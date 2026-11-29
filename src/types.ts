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
  { id: "ink", label: "Black", value: "#0a0a0a" },
  { id: "charcoal", label: "Charcoal", value: "#2c2c2c" },
  { id: "slate", label: "Slate", value: "#5a5a5a" },
  { id: "umber", label: "Umber", value: "#4a3728" },
  { id: "sepia", label: "Sepia", value: "#6b4f3a" },
] as const;

export const SKIN_TONES = {
  woman: "#c4a484",
  man: "#b08968",
} as const;
