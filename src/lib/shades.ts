// Swatch colours for shade names used in the Shopify "Shade" option.
const SHADE_COLORS: Record<string, string> = {
  rosewood: "#9E5A5F",
  "classic red": "#B3202E",
  "nude blush": "#D9A08F",
  "crystal pink": "#F4B6C6",
  peach: "#F6B38E",
  berry: "#8E2F52",
  ivory: "#F3DFC8",
  sand: "#E3C19D",
  honey: "#CE9F6C",
  caramel: "#A8743F",
  porcelain: "#F6E6D6",
  beige: "#E2C3A1",
  tan: "#BD8B5A",
  black: "#1C1C1E",
  brown: "#5B3A29",
};

export const FALLBACK_SHADE = "#D4A373";

export function shadeColor(name: string): string {
  return SHADE_COLORS[name.trim().toLowerCase()] ?? FALLBACK_SHADE;
}

export const CATEGORIES = ["Lipsticks", "Foundations", "Skincare", "Eye Makeup"] as const;
