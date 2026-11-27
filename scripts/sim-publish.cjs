#!/usr/bin/env node
// npm run sim-publish -- <slug> [--refresh]
//
// Publish kit for no-voiceover sim reels (pixel-sim-reel skill), from src/reels/sim-covers.json:
//   public/<slug>/cover-bg.png   clean reel frame (captions hidden); re-rendered with --refresh
//   renders/<slug>/cover.png     1080x1920 reel cover
// caption.txt (Instagram) and youtube.txt (YouTube Shorts) are written by Claude; this checks they exist.
const { execSync } = require("child_process");
const fs = require("fs");

const args = process.argv.slice(2);
const refresh = args.includes("--refresh");
const slug = args.find((a) => !a.startsWith("--"));
const covers = JSON.parse(fs.readFileSync("src/reels/sim-covers.json", "utf8"));
if (!slug || !covers[slug]) {
  console.error(`usage: npm run sim-publish -- <slug>   (slugs: ${Object.keys(covers).join(", ")})`);
  process.exit(1);
}
const spec = covers[slug];
const run = (cmd) => execSync(cmd, { stdio: ["ignore", "ignore", "inherit"] });

const bg = `public/${slug}/cover-bg.png`;
if (refresh || !fs.existsSync(bg)) {
  console.log(`[${slug}] cover background: ${spec.reelId} frame ${spec.frame} (captions hidden)`);
  fs.writeFileSync("out/sim-cover-props.json", JSON.stringify({ hideCaptions: true }));
  run(`npx remotion still ${spec.reelId} ${bg} --frame=${spec.frame} --props=out/sim-cover-props.json`);
}
fs.mkdirSync(`renders/${slug}`, { recursive: true });
console.log(`[${slug}] cover`);
run(`npx remotion still SimCover-${slug} renders/${slug}/cover.png`);
for (const txt of ["caption.txt", "youtube.txt"]) {
  const p = `renders/${slug}/${txt}`;
  if (!fs.existsSync(p)) console.warn(`! missing ${p}`);
}
console.log(`done: renders/${slug}/  cover.png  caption.txt  youtube.txt`);
