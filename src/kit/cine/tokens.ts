// Design tokens for the cinematic-explainer-reel format (see the skill's references/visual-system.md).
export const C = {
  base: "#0E1A2E",
  baseDeep: "#08111F",
  grid: "rgba(120,160,220,0.08)",
  panel: "rgba(14,26,46,0.80)",
  stroke: "rgba(150,190,255,0.28)",
  text: "#F2F5FA",
  dim: "#8FA3BF",
  cyan: "#4FE3F0",
  amber: "#F5C542",
  green: "#3DDC97",
  red: "#F0506E",
  ink: "#141414",
} as const;

export const FONT = {
  mono: "'JetBrains Mono', 'Consolas', monospace",
  chip: "'Barlow Condensed', 'Arial Narrow', sans-serif",
  ui: "'Inter', 'Segoe UI', sans-serif",
} as const;

export const W = 1080;
export const H = 1920;
export const FPS = 30;
