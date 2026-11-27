#!/usr/bin/env node
// npm run sim-audio -- <slug>
// Generates public/<slug>/soundtrack.mp3 from scripts/chiptune/<slug>-score.ts (pixel-sim-reel skill).
// The score imports the reel's timeline.ts, so audio and visuals share one source of timing.
const { execFileSync } = require("child_process");
const fs = require("fs");

const slug = process.argv[2];
const score = `scripts/chiptune/${slug}-score.ts`;
if (!slug || !fs.existsSync(score)) {
  const have = fs.readdirSync("scripts/chiptune").filter((f) => f.endsWith("-score.ts")).map((f) => f.replace("-score.ts", ""));
  console.error(`usage: npm run sim-audio -- <slug>   (scores: ${have.join(", ")})`);
  process.exit(1);
}
execFileSync(process.execPath, ["--experimental-strip-types", "--no-warnings", score], { stdio: "inherit" });
