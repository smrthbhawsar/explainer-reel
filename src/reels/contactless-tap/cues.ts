import file from "../../../public/contactless-tap/cues.json";
import { cueAccess, CueFile } from "../../kit/cine/timing";

export const CUES = file as unknown as CueFile;
export const { cue, beat } = cueAccess(CUES);
/** VO length + 0.5 s tail */
export const DURATION = CUES.frames + 15;
/** last ~0.5 s = the frame-0 shot, so the reel loops */
export const LOOP_AT = DURATION - 14;
