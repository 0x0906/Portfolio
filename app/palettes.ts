// Keep the stored IDs stable when updating the display names and colors.
export const palettes = {
  tide: "Studio Blue",
  cherry: "Ink & Ember",
  mint: "Pine & Sand",
  iris: "Violet & Mint",
  plum: "Ruby & Honey",
  citrus: "Teal & Coral",
};

export type Palette = keyof typeof palettes;
export const paletteKey = "portfolio-palette";
export const defaultPalette: Palette = "tide";
