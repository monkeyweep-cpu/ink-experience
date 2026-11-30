export type Gender = "woman" | "man";
export type CameraFocus = "torso" | "back" | "calf";

export type FontId =
  | "orchid"
  | "script"
  | "editorial"
  | "fineline"
  | "blackletter"
  | "italiana"
  | "classic"
  | "bodoni";

export interface TattooConfig {
  text: string;
  size: number;
  inkColor: string;
  gender: Gender;
  focus: CameraFocus;
  fontId: FontId;
  skinTone: string;
}

export const FONT_STYLES: {
  id: FontId;
  label: string;
  css: string;
  canvas: string;
}[] = [
  {
    id: "orchid",
    label: "Orquídea",
    css: "var(--font-orchid)",
    canvas: '"Great Vibes", cursive',
  },
  {
    id: "script",
    label: "Cursiva fina",
    css: "var(--font-script)",
    canvas: '"Allura", cursive',
  },
  {
    id: "editorial",
    label: "Editorial",
    css: "var(--font-editorial)",
    canvas: 'italic 500 1em "Playfair Display", Georgia, serif',
  },
  {
    id: "fineline",
    label: "Línea fina",
    css: "var(--font-fineline)",
    canvas: '500 1em "Caveat", cursive',
  },
  {
    id: "blackletter",
    label: "Gótica",
    css: "var(--font-blackletter)",
    canvas: '"UnifrakturMaguntia", "Times New Roman", serif',
  },
  {
    id: "italiana",
    label: "Italiana",
    css: "var(--font-italiana)",
    canvas: '"Italianno", cursive',
  },
  {
    id: "classic",
    label: "Clásica",
    css: "var(--font-classic)",
    canvas: '500 1em "Cinzel", "Times New Roman", serif',
  },
  {
    id: "bodoni",
    label: "Bodoni",
    css: "var(--font-bodoni)",
    canvas: 'italic 500 1em "Libre Bodoni", Georgia, serif',
  },
];

export const INK_COLORS = [
  { id: "ink", label: "Negro", value: "#14110f" },
  { id: "charcoal", label: "Carbón", value: "#2e2a26" },
  { id: "slate", label: "Pizarra", value: "#5c564e" },
  { id: "umber", label: "Sombra", value: "#4a3728" },
  { id: "sepia", label: "Sepia", value: "#6b4f3a" },
] as const;

/** Tonos de piel seleccionables (sidebar de referencia). */
export const SKIN_SWATCHES = [
  { id: "marfil", label: "Marfil", value: "#e8d4bc" },
  { id: "arena", label: "Arena", value: "#d4b396" },
  { id: "miel", label: "Miel", value: "#c4a07a" },
  { id: "canela", label: "Canela", value: "#a67b5b" },
  { id: "cacao", label: "Cacao", value: "#7a5640" },
  { id: "ebano", label: "Ébano", value: "#5c4030" },
] as const;

export const DEFAULT_SKIN: Record<Gender, string> = {
  woman: SKIN_SWATCHES[1].value,
  man: SKIN_SWATCHES[2].value,
};
