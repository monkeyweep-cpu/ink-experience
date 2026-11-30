export type Gender = "woman" | "man";
export type CameraFocus = "torso" | "back" | "calf";

export interface TattooConfig {
  text: string;
  size: number;
  inkColor: string;
  gender: Gender;
  focus: CameraFocus;
}

export const INK_COLORS = [
  { id: "ink", label: "Negro", value: "#0a0a0a" },
  { id: "charcoal", label: "Carbón", value: "#2c2c2c" },
  { id: "slate", label: "Pizarra", value: "#5a5a5a" },
  { id: "umber", label: "Sombra", value: "#4a3728" },
  { id: "sepia", label: "Sepia", value: "#6b4f3a" },
] as const;

export const SKIN_TONES = {
  woman: "#d4b396",
  man: "#b89272",
} as const;
