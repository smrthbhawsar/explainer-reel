import { continueRender, delayRender, staticFile } from "remotion";

// OFL fonts in public/fonts (licences alongside). Loaded once per bundle.
const FACES: [string, string, FontFaceDescriptors][] = [
  ["JetBrains Mono", "fonts/JetBrainsMono-Variable.ttf", { weight: "100 800" }],
  ["Barlow Condensed", "fonts/BarlowCondensed-Bold.ttf", { weight: "700" }],
  ["Barlow Condensed", "fonts/BarlowCondensed-SemiBold.ttf", { weight: "600" }],
  ["Inter", "fonts/Inter-Variable.ttf", { weight: "100 900" }],
];

let started = false;
export const loadCineFonts = () => {
  if (started || typeof document === "undefined") return;
  started = true;
  const handle = delayRender("cine fonts");
  Promise.all(
    FACES.map(([family, file, desc]) => {
      const face = new FontFace(family, `url(${staticFile(file)})`, desc);
      return face.load().then((f) => document.fonts.add(f));
    }),
  )
    .then(() => continueRender(handle))
    .catch((err) => {
      console.error("font load failed", err);
      continueRender(handle);
    });
};
