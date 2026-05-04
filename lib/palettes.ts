export interface PaletteMeta {
  id: string;
  label: string;
  colors: string[];
}

export const PALETTE_LIST: PaletteMeta[] = [
  {
    id: "vercel",
    label: "Vercel",
    colors: [
      "#0070F3", "#7928CA", "#FF0080", "#F5A623", "#50E3C2",
      "#79FFE1", "#FF4D4D", "#F81CE5", "#0070F3", "#A100FF",
      "#67D7F0", "#FFB3D9", "#88FFCB", "#FFE45C",
    ],
  },
  {
    id: "linear",
    label: "Linear",
    colors: [
      "#5E6AD2", "#26B5CE", "#5C50C0", "#9B7EE3", "#26C2A4",
      "#F2C94C", "#EF6F58", "#EB5757", "#BB87FC", "#0BC1B5",
      "#3DB3F2", "#F195A0", "#A78BFA", "#FBCB6F",
    ],
  },
  {
    id: "stripe",
    label: "Stripe",
    colors: [
      "#635BFF", "#00D4FF", "#FF5996", "#FFB800", "#00C896",
      "#7A73FF", "#5AC8FA", "#FF7A93", "#FFD75A", "#34D7B5",
      "#9FA8FF", "#86E5FF", "#FFB1C9", "#FFE49A",
    ],
  },
  {
    id: "intercom",
    label: "Intercom",
    colors: [
      "#286EFA", "#1DC9B7", "#FF7A59", "#7B61FF", "#00A4BD",
      "#F5C26B", "#E84D8A", "#64C7FF", "#36B37E", "#FF6B6B",
      "#845EF7", "#20C997", "#FD7E14", "#339AF0",
    ],
  },
  {
    id: "amplitude",
    label: "Amplitude",
    colors: [
      "#6C5CE7", "#0984E3", "#00CEC9", "#55EFC4", "#FDCB6E",
      "#E17055", "#D63031", "#E84393", "#A29BFE", "#74B9FF",
      "#81ECEC", "#FFEAA7", "#FAB1A0", "#FD79A8",
    ],
  },
  {
    id: "mixpanel",
    label: "Mixpanel",
    colors: [
      "#7856FF", "#FF5C8D", "#3FE0D0", "#FFC940", "#0FA8FF",
      "#FF6B6B", "#9D7CFF", "#5DD0FF", "#FFB347", "#7FE6BC",
      "#B196FF", "#FF8FB1", "#85F1E5", "#FFE082",
    ],
  },
  {
    id: "neon",
    label: "Neon",
    colors: [
      "#FF006E", "#FB5607", "#FFBE0B", "#8338EC", "#3A86FF",
      "#06D6A0", "#EF476F", "#FFD166", "#26547C", "#FF6B6B",
      "#4ECDC4", "#45B7D1", "#96CEB4", "#FFEEAD",
    ],
  },
  {
    id: "pastel",
    label: "Pastel",
    colors: [
      "#FFB3BA", "#FFDFBA", "#FFFACC", "#BAFFC9", "#BAE1FF",
      "#E8BAFF", "#FFB3E6", "#B3FFB3", "#B3D9FF", "#FFD9B3",
      "#D9B3FF", "#B3FFD9", "#FFB3B3", "#B3FFFF",
    ],
  },
  {
    id: "earth",
    label: "Earth",
    colors: [
      "#5D4037", "#6D4C41", "#795548", "#8D6E63", "#A1887F",
      "#4E342E", "#3E2723", "#D7CCC8", "#BCAAA4", "#8B4513",
      "#A0522D", "#CD853F", "#DEB887", "#D2B48C",
    ],
  },
];

export const PALETTES: Record<string, string[]> = Object.fromEntries(
  PALETTE_LIST.map((p) => [p.id, p.colors])
);

export const PALETTE_NAMES = PALETTE_LIST.map((p) => p.id);
