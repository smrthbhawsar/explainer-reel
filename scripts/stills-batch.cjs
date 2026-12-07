#!/usr/bin/env node
// node scripts/stills-batch.cjs <CompositionId> <slug> <frame> [...]  -> out/stills/<slug>/f<frame>.png (one bundle, many stills)
const path = require("path");
const { bundle } = require("@remotion/bundler");
const { renderStill, selectComposition } = require("@remotion/renderer");
const [id, slug, ...frames] = process.argv.slice(2);
(async () => {
  const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), rspack: true });
  const chromiumOptions = { gl: "angle" };
  const composition = await selectComposition({ serveUrl, id, chromiumOptions });
  for (const f of frames) {
    const output = `out/stills/${slug}/f${f}.png`;
    await renderStill({ serveUrl, composition, frame: Number(f), output, chromiumOptions, overwrite: true });
    console.log(output);
  }
})().catch((e) => { console.error(e); process.exit(1); });
