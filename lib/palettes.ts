export const PALETTES: Record<string, string[]> = {
  amplitude: [
    "#6C5CE7", "#0984E3", "#00CEC9", "#55EFC4", "#FDCB6E",
    "#E17055", "#D63031", "#E84393", "#A29BFE", "#74B9FF",
    "#81ECEC", "#FFEAA7", "#FAB1A0", "#FD79A8",
  ],
  pastel: [
    "#FFB3BA", "#FFDFBA", "#FFFFBA", "#BAFFC9", "#BAE1FF",
    "#E8BAFF", "#FFB3E6", "#B3FFB3", "#B3D9FF", "#FFD9B3",
    "#D9B3FF", "#B3FFD9", "#FFB3B3", "#B3FFFF",
  ],
  neon: [
    "#FF006E", "#FB5607", "#FFBE0B", "#8338EC", "#3A86FF",
    "#06D6A0", "#EF476F", "#FFD166", "#26547C", "#FF6B6B",
    "#4ECDC4", "#45B7D1", "#96CEB4", "#FFEEAD",
  ],
  monochrome: [
    "#1A1A2E", "#16213E", "#0F3460", "#533483", "#4A347F",
    "#3B1F6E", "#6A5ACD", "#7B68EE", "#9370DB", "#8A2BE2",
    "#9400D3", "#BA55D3", "#DA70D6", "#EE82EE",
  ],
  mixpanel: [
    "#4F44E0", "#7B83EB", "#1DB0F6", "#00C2B3", "#36B37E",
    "#F5A623", "#FF6C4E", "#E8384F", "#D64292", "#9C5FD0",
    "#6554C0", "#3A86FF", "#00B8D9", "#57D9A3",
  ],
  earth: [
    "#5D4037", "#6D4C41", "#795548", "#8D6E63", "#A1887F",
    "#4E342E", "#3E2723", "#D7CCC8", "#BCAAA4", "#8B4513",
    "#A0522D", "#CD853F", "#DEB887", "#D2B48C",
  ],
};

export const PALETTE_NAMES = Object.keys(PALETTES) as Array<keyof typeof PALETTES>;
