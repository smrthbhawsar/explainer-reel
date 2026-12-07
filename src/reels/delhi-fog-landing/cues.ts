import file from "../../../public/delhi-fog-landing/cues.json";
import { cueAccess, CueFile } from "../../kit/cine/timing";

export const CUES = file as unknown as CueFile;
export const { cue, beat } = cueAccess(CUES);
/** VO length + 0.5 s tail */
export const DURATION = CUES.frames + 15;
