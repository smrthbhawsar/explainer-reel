"""
Cue alignment for cinematic-explainer-reel.

The reel has NO running subtitles. On-screen text is a small set of keyword chips,
"Ise kehte hain" term cards, section kickers and HUD panels, each of which must land
on the exact spoken word. This script finds those times.

Two modes:

  prep   vo.marked.txt  ->  vo.elevenlabs.txt (markers stripped, paste into ElevenLabs)
  align  vo.marked.txt + voiceover.mp3  ->  cues.json, words.json, beats.json

Marker syntax inside vo.marked.txt (write the VO in Devanagari with English tech
terms in Latin script, exactly as it will be spoken):

  {c:outer}आउटर सिग्नल      -> cue "outer" fires at the start of the next spoken word
  {b:hook}                     -> beat (scene) boundary, same timing rule
  # lines starting with '#' are comments and are ignored

Usage (from repo root):
  tools/whisper/.venv/Scripts/python -I -X utf8 .claude/skills/cinematic-explainer-reel/scripts/cue_align.py prep  public/<slug>/vo.marked.txt
  tools/whisper/.venv/Scripts/python -I -X utf8 .claude/skills/cinematic-explainer-reel/scripts/cue_align.py align public/<slug>/vo.marked.txt public/<slug>/voiceover.mp3

align writes next to the marked script:
  cues.json   {"fps":30,"duration":s,"cues":{id:{"t":s,"frame":n,"matched":bool}}, "beats":{...}}
  words.json  every recognised word with start/end (for debugging / fine sync)
"""
import sys, os, re, json, glob, site, subprocess, difflib, unicodedata

FPS = 30
MARK = re.compile(r"\{([cb]):([A-Za-z0-9_\-]+)\}")


def read_marked(path):
    lines = [l for l in open(path, encoding="utf8").read().splitlines() if not l.lstrip().startswith("#")]
    return "\n".join(lines)


def tokens_with_marks(text):
    """Return list of script words and list of (kind, id, word_index)."""
    words, marks = [], []
    pos = 0
    for m in MARK.finditer(text):
        chunk = text[pos:m.start()]
        words += chunk.split()
        marks.append((m.group(1), m.group(2), len(words)))
        pos = m.end()
    words += text[pos:].split()
    return words, marks


def norm(w):
    w = unicodedata.normalize("NFC", w.lower())
    w = w.replace("़", "")            # nukta
    w = w.replace("ँ", "ं")      # chandrabindu -> anusvara
    w = re.sub(r"[^\wऀ-ॿ]", "", w)
    w = re.sub(r"[ा-ौॢॣ]", "", w)  # drop matras: whisper spells vowels loosely
    return w


def prep(marked):
    text = read_marked(marked)
    clean = MARK.sub("", text)
    clean = re.sub(r"[ \t]+", " ", clean).strip() + "\n"
    out = os.path.join(os.path.dirname(marked), "vo.elevenlabs.txt")
    open(out, "w", encoding="utf8").write(clean)
    words, marks = tokens_with_marks(text)
    print(f"wrote {out}\n{len(words)} words, {sum(1 for k,_,_ in marks if k=='c')} cues, "
          f"{sum(1 for k,_,_ in marks if k=='b')} beats")
    print(f"at ~3.0 words/s that is ~{len(words)/3.0:.0f}s of voiceover")


def load_audio(path):
    import numpy as np
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.int16).astype("float32") / 32768.0


def transcribe(audio):
    for sp in site.getsitepackages():
        for d in glob.glob(os.path.join(sp, "nvidia", "*", "bin")):
            os.add_dll_directory(d)
            os.environ["PATH"] = d + os.pathsep + os.environ["PATH"]
    from faster_whisper import WhisperModel
    try:
        model = WhisperModel("large-v3", device="cuda", compute_type="float16")
    except Exception:
        model = WhisperModel("large-v3", device="cpu", compute_type="int8")
    sr, ch = 16000, 10
    # Default: one pass over the clean VO (exact times). CUE_CHUNKED=1 for audio with music under
    # the voice (e.g. reference reels), where whisper otherwise skips whole stretches.
    if os.environ.get("CUE_CHUNKED") != "1":
        ch = len(audio) // sr + 1
    def run(seg, off):
        segs, _ = model.transcribe(seg, language="hi", beam_size=5, word_timestamps=True,
                                   vad_filter=False, condition_on_previous_text=False,
                                   no_speech_threshold=None, log_prob_threshold=None,
                                   compression_ratio_threshold=None)
        return [(w.word.strip(), w.start + off, w.end + off)
                for s in segs for w in (s.words or []) if w.word.strip()]

    out = []
    for i in range(0, len(audio), ch * sr):
        seg = audio[i:i + ch * sr]
        if len(seg) < sr // 2:
            continue
        out += run(seg, i / sr)

    # Whisper sometimes silently skips a whole stretch of a long single pass. Re-transcribe
    # every gap > 2.5 s between word STARTS on its own (a skipped stretch often shows up as one
    # word stretched over it) and merge the new words back in.
    dur = len(audio) / sr
    starts = [0.0] + [s for _, s, _ in out] + [dur]
    for a, b in zip(starts, starts[1:]):
        if b - a > 2.5:
            lo, hi = max(0.0, a - 0.1), min(dur, b + 0.1)
            redo = [x for x in run(audio[int(lo * sr):int(hi * sr)], lo) if a - 0.15 <= x[1] < b - 0.05]
            if len(redo) >= 3:  # the slice found real speech: replace the stretched word(s)
                print(f"re-transcribed gap {a:.2f}-{b:.2f}s: {len(redo)} words")
                out = [x for x in out if not (a - 0.15 <= x[1] < b - 0.05)] + redo
    out.sort(key=lambda x: x[1])
    return out


def align(marked, audio_path):
    text = read_marked(marked)
    words, marks = tokens_with_marks(text)
    audio = load_audio(audio_path)
    duration = len(audio) / 16000
    heard = transcribe(audio)

    a = [norm(w) for w in words]
    b = [norm(w) for w, _, _ in heard]
    sm = difflib.SequenceMatcher(a=a, b=b, autojunk=False)
    idx2t = {}
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            idx2t[blk.a + k] = heard[blk.b + k][1]

    known = sorted(idx2t.items())
    def time_for(i):
        if i in idx2t:
            return idx2t[i], True
        # linear interpolation between nearest matched script words
        prev = max((p for p in known if p[0] < i), default=(0, 0.0), key=lambda p: p[0])
        nxt = min((p for p in known if p[0] > i), default=(len(words), duration), key=lambda p: p[0])
        span = max(nxt[0] - prev[0], 1)
        return prev[1] + (nxt[1] - prev[1]) * (i - prev[0]) / span, False

    cues, beats = {}, {}
    for kind, cid, wi in marks:
        t, ok = time_for(min(wi, len(words) - 1))
        rec = {"t": round(t, 3), "frame": int(round(t * FPS)), "matched": ok,
               "word": words[wi] if wi < len(words) else ""}
        (cues if kind == "c" else beats)[cid] = rec

    out_dir = os.path.dirname(marked)
    json.dump({"fps": FPS, "duration": round(duration, 3), "frames": int(duration * FPS) + 1,
               "cues": cues, "beats": beats},
              open(os.path.join(out_dir, "cues.json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)
    json.dump([{"w": w, "s": round(s, 3), "e": round(e, 3)} for w, s, e in heard],
              open(os.path.join(out_dir, "words.json"), "w", encoding="utf8"), ensure_ascii=False, indent=0)

    matched = len(idx2t) / max(len(words), 1)
    print(f"duration {duration:.2f}s = {int(duration*FPS)+1} frames @30fps")
    print(f"script words {len(words)}, heard {len(heard)}, matched {matched:.0%}")
    print(f"pace {len(words)/duration:.2f} words/s")
    for name, d in (("BEATS", beats), ("CUES", cues)):
        print(f"-- {name}")
        for k, v in d.items():
            flag = "" if v["matched"] else "  (interpolated)"
            print(f"{v['t']:7.2f}s  f{v['frame']:<5} {k:<22} {v['word']}{flag}")
    if matched < 0.6:
        print("WARNING: low match rate. Is the audio the clean VO (no music)? Does the script match what was spoken?")


if __name__ == "__main__":
    if len(sys.argv) >= 3 and sys.argv[1] == "prep":
        prep(sys.argv[2])
    elif len(sys.argv) >= 4 and sys.argv[1] == "align":
        align(sys.argv[2], sys.argv[3])
    else:
        print(__doc__)
        sys.exit(1)
