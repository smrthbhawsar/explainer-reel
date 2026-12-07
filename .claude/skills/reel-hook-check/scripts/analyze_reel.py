"""
Pre-publish analyzer for a rendered reel (any format in this repo).

Measures what can be measured objectively and writes:
  <out>/report.json     all numbers + automatic PASS/WARN/FAIL checks
  <out>/hook.png        frames at 0.0 .. 3.0 s (scroll-stop + first 3 s)
  <out>/timeline_*.png  one frame every 2 s (pacing / safe zones / on-screen text)
  <out>/ends.png        first frame vs last frame (loop check)
  <out>/transcript.txt  word-timed transcript (first 5 s marked)

Usage (repo root):
  tools/whisper/.venv/Scripts/python -I -X utf8 .claude/skills/reel-hook-check/scripts/analyze_reel.py renders/<slug>.mp4 [--lang hi|en|auto] [--out out/reel-check/<slug>]
"""
import sys, os, re, json, glob, site, subprocess, argparse
import numpy as np

p = argparse.ArgumentParser()
p.add_argument("video")
p.add_argument("--lang", default="hi")
p.add_argument("--out", default=None)
p.add_argument("--max", type=float, default=90.0, help="channel length cap in seconds")
a = p.parse_args()
slug = os.path.splitext(os.path.basename(a.video))[0]
out = a.out or os.path.join("out", "reel-check", slug)
os.makedirs(out, exist_ok=True)

def run(cmd, binary=False):
    r = subprocess.run(cmd, capture_output=True)
    return r.stdout if binary else (r.stdout + r.stderr).decode("utf8", "ignore")

# ── metadata ──
probe = json.loads(run(["ffprobe", "-v", "error", "-show_entries", "format=duration:stream=width,height,r_frame_rate,codec_type", "-of", "json", a.video]))
dur = float(probe["format"]["duration"])
vs = [s for s in probe["streams"] if s["codec_type"] == "video"][0]
W, H = int(vs["width"]), int(vs["height"])
fps = eval(vs["r_frame_rate"])

# ── loudness ──
lo = run(["ffmpeg", "-hide_banner", "-i", a.video, "-af", "ebur128=peak=true", "-f", "null", "-"])
I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", lo)[-1])
peak = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", lo)[-1])

# ── motion curve (6 fps, 90x160 grey) ──
MF = 6
raw = run(["ffmpeg", "-v", "error", "-i", a.video, "-vf", f"fps={MF},scale=90:160,format=gray", "-f", "rawvideo", "-"], binary=True)
frames = np.frombuffer(raw, np.uint8).reshape(-1, 160, 90).astype(np.float32)
diff = np.abs(np.diff(frames, axis=0)).mean(axis=(1, 2))  # mean abs change per step (0..255)
t_diff = (np.arange(len(diff)) + 1) / MF
first1 = float(diff[t_diff <= 1.0].mean()) if len(diff) else 0.0
first3 = float(diff[t_diff <= 3.0].mean()) if len(diff) else 0.0
STATIC = 0.35  # below this a step looks like a still image (a slow push-in is ~0.3-0.6)
static_runs, run_start = [], None
for i, d in enumerate(diff):
    t = t_diff[i]
    if t > 0.92 * dur:  # the sign-off / loop shot may hold still on purpose
        break
    if d < STATIC and run_start is None:
        run_start = t - 1 / MF
    if (d >= STATIC or i == len(diff) - 1) and run_start is not None:
        if t - run_start >= 2.5:
            static_runs.append([round(float(run_start), 2), round(float(t), 2)])
        run_start = None
cuts = [round(float(t), 2) for t, d in zip(t_diff, diff) if d > 18]
# visual events = anything a viewer notices (cut, chip pop, card, big camera move)
events = [float(t) for t, d in zip(t_diff, diff) if d > 1.2 and t < 0.92 * dur]
ev_gaps = np.diff([0.0] + events + [0.92 * dur]) if events else np.array([dur])
f0 = frames[0]
f0_contrast = float(f0.std())
loop_sim = float(1 - np.abs(frames[0] - frames[-1]).mean() / 255) if len(frames) > 1 else 0.0

# ── frames for visual review ──
def sheet(times, name, cols):
    tmp = os.path.join(out, "_f")
    os.makedirs(tmp, exist_ok=True)
    files = []
    for i, t in enumerate(times):
        f = os.path.join(tmp, f"{name}_{i:03d}.png")
        run(["ffmpeg", "-v", "error", "-y", "-ss", f"{max(0, t):.2f}", "-i", a.video, "-frames:v", "1", "-vf", "scale=270:-1", f])
        if os.path.exists(f):
            files.append(f)
    if not files:
        return None
    rows = (len(files) + cols - 1) // cols
    dst = os.path.join(out, f"{name}.png")
    run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(tmp, f"{name}_%03d.png"), "-vf", f"tile={cols}x{rows}:padding=6:color=white", "-frames:v", "1", dst])
    return dst

hook_png = sheet([0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0], "hook", 7)
tl = [t for t in np.arange(0, dur, 2.0)]
timeline = [sheet(tl[i:i + 12], f"timeline_{i // 12 + 1}", 6) for i in range(0, len(tl), 12)]
ends_png = sheet([0, dur - 0.1], "ends", 2)

# ── speech: word timings (whisper) ──
for sp in site.getsitepackages():
    for d in glob.glob(os.path.join(sp, "nvidia", "*", "bin")):
        os.add_dll_directory(d)
        os.environ["PATH"] = d + os.pathsep + os.environ["PATH"]
from faster_whisper import WhisperModel
audio = np.frombuffer(run(["ffmpeg", "-v", "error", "-i", a.video, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], binary=True), np.int16).astype(np.float32) / 32768
try:
    model = WhisperModel("large-v3", device="cuda", compute_type="float16")
except Exception:
    model = WhisperModel("large-v3", device="cpu", compute_type="int8")
segs, info = model.transcribe(audio, language=None if a.lang == "auto" else a.lang, beam_size=5, word_timestamps=True,
                              vad_filter=False, condition_on_previous_text=False,
                              no_speech_threshold=None, log_prob_threshold=None, compression_ratio_threshold=None)
words = [(w.word.strip(), round(float(w.start), 2), round(float(w.end), 2)) for s in segs for w in (s.words or []) if w.word.strip()]
first_word = words[0][1] if words else None
w3 = [w for w in words if w[1] < 3.0]
QWORDS = r"(क्यों|क्यूं|क्यूँ|कैसे|क्या|kyun|kaise|why|how|what|\?)"
q_time = next((w[1] for w in words if re.search(QWORDS, w[0], re.I)), None)
CTA = r"(कमेंट|कॉमेंट|फॉलो|सब्सक्राइब|लाइक|शेयर|सेव|comment|follow|subscribe|like|share|save|dm)"
cta_hits = [(w[0], float(w[1])) for w in words if re.search(CTA, w[0], re.I)]
mid_cta = [c for c in cta_hits if c[1] < 0.85 * dur]
SIGN = r"(this|stack|sixty|सिक्स्टी|स्टैक|स्टेक|channel|चैनल|everyday)"
signoff = [(w[0], float(w[1])) for w in words if w[1] > dur - 6 and re.search(SIGN, w[0], re.I)]
sil = run(["ffmpeg", "-hide_banner", "-i", a.video, "-af", "silencedetect=noise=-38dB:d=1.0", "-f", "null", "-"])
silences = [(float(s), float(e)) for s, e in zip(re.findall(r"silence_start: ([\d.]+)", sil), re.findall(r"silence_end: ([\d.]+)", sil))]
long_sil = [(round(s, 2), round(e, 2)) for s, e in silences if s < dur * 0.9 and e - s > 1.0]

with open(os.path.join(out, "transcript.txt"), "w", encoding="utf8") as f:
    for w, s, e in words:
        f.write(f"{'>>' if s < 5 else '  '} {s:6.2f}  {w}\n")

# ── automatic checks ──
def chk(id, ok, warn, msg):
    return {"id": id, "status": "PASS" if ok else ("WARN" if warn else "FAIL"), "msg": msg}
checks = [
    chk("A1 frame-0 motion (pixel)", first1 >= 1.2, True, f"pixel change 0–1 s = {first1:.2f}. Indicative only: slow zooms/chip pops inflate it, faint subjects deflate it. CONFIRM on hook.png that a subject visibly moves"),
    chk("A2 frame-0 contrast", f0_contrast >= 40, f0_contrast >= 28, f"frame-0 luminance spread {f0_contrast:.0f} (≥40 punchy; <28 washed out, weak scroll-stopper)"),
    chk("A3 speech starts fast", first_word is not None and first_word <= 0.5, first_word is not None and first_word <= 1.0, f"first word at {first_word} s (≤0.5 s)"),
    chk("A5 spoken question by 3 s", q_time is not None and q_time <= 3.0, True, f"first spoken question word at {q_time} s. Signal only: a strong claim + on-screen headline by 3 s also opens the gap; the rubric (M2/M3) decides"),
    chk("A6 words in first 3 s", len(w3) >= 7, len(w3) >= 5, f"{len(w3)} words in 0–3 s: {' '.join(w[0] for w in w3)}"),
    chk("B7 no static stretch", not static_runs, len(static_runs) <= 1 and all(e - s < 4 for s, e in static_runs), f"stretches >2.5 s with almost no motion: {static_runs or 'none'}"),
    chk("B8 visual event cadence", float(np.max(ev_gaps)) <= 5.0, True, f"longest gap between visual events {float(np.max(ev_gaps)):.1f} s (≤4 s; events = cuts, chip pops, cards, big moves); {len(cuts)} hard cuts"),
    chk("B10 no dead air", not long_sil, len(long_sil) <= 1, f"VO silences >1 s before the last 10%: {long_sil or 'none'}"),
    chk("C12 length", dur <= a.max, dur <= a.max + 5, f"{dur:.1f} s (cap {a.max:.0f} s; 60–75 s ideal)"),
    chk("C13 loops", loop_sim >= 0.92, loop_sim >= 0.85, f"first/last frame similarity {loop_sim:.2f}"),
    chk("C14 no spoken CTA", not cta_hits, False, f"spoken CTA words: {cta_hits or 'none'} (CTAs belong in on-screen text + caption + pinned comment)"),
    chk("C15 no spoken sign-off", not signoff, False, f"brand/sign-off words in the last 6 s: {signoff or 'none'}"),
    chk("D16 loudness", abs(I + 14) <= 1 and peak <= -1.0, abs(I + 14) <= 2, f"{I} LUFS, peak {peak} dBFS (target −14 ±1, ≤ −1)"),
    chk("D17 format", (W, H) == (1080, 1920) and round(fps) == 30, (W, H) == (1080, 1920), f"{W}x{H} @ {fps:.2f} fps"),
]
report = {
    "video": a.video, "duration": round(dur, 2), "loudness": {"I": I, "peak": peak},
    "motion": {"first_1s": round(first1, 2), "first_3s": round(first3, 2), "frame0_contrast": round(f0_contrast, 1), "static_runs": static_runs, "hard_cuts": cuts, "longest_event_gap": round(float(np.max(ev_gaps)), 2)},
    "speech": {"first_word": first_word, "words_0_3s": [w[0] for w in w3], "first_question_at": q_time, "cta_words": cta_hits, "long_silences": long_sil},
    "loop_similarity": round(loop_sim, 3),
    "images": {"hook": hook_png, "timeline": [t for t in timeline if t], "ends": ends_png},
    "checks": checks,
}
json.dump(report, open(os.path.join(out, "report.json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)
print(f"\n{slug}: {dur:.1f}s · {I} LUFS · motion 0–1s {first1:.2f}\n")
for c in checks:
    print(f"  {c['status']:4}  {c['id']:28} {c['msg']}")
print(f"\nimages: {out}  (hook.png, timeline_*.png, ends.png) · transcript.txt")
