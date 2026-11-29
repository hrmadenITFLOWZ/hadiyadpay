import type { EditorTextFontFamily } from "./card-editor";

export interface EditorFontDefinition {
  id: EditorTextFontFamily;
  label: string;
  cssFamily: string;
  weight?: number;
}

export const editorFontDefinitions: EditorFontDefinition[] = [
  {
    id: "fuzzy-bubbles",
    label: "Fuzzy Bubbles",
    cssFamily: "var(--font-fuzzy-bubbles), cursive",
  },
  {
    id: "life-savers-bold",
    label: "Life Savers Bold",
    cssFamily: "var(--font-life-savers), cursive",
    weight: 700,
  },
  {
    id: "poppins-regular",
    label: "Poppins Regular",
    cssFamily: "var(--font-poppins), sans-serif",
    weight: 400,
  },
  {
    id: "poppins-bold",
    label: "Poppins Bold",
    cssFamily: "var(--font-poppins), sans-serif",
    weight: 700,
  },
  {
    id: "dancing-script",
    label: "Dancing Script",
    cssFamily: "var(--font-dancing-script), cursive",
  },
  {
    id: "architects-daughter",
    label: "Architects Daughter",
    cssFamily: "var(--font-architects-daughter), cursive",
  },
  {
    id: "reenie-beanie",
    label: "Reenie Beanie",
    cssFamily: "var(--font-reenie-beanie), cursive",
  },
  {
    id: "grandstander",
    label: "Grandstander",
    cssFamily: "var(--font-grandstander), cursive",
  },
  {
    id: "delicious-handrawn",
    label: "Delicious Handrawn",
    cssFamily: "var(--font-delicious-handrawn), cursive",
  },
  {
    id: "chewy",
    label: "Chewy",
    cssFamily: "var(--font-chewy), cursive",
  },
  {
    id: "gloria-hallelujah",
    label: "Gloria Hallelujah",
    cssFamily: "var(--font-gloria-hallelujah), cursive",
  },
  {
    id: "handlee",
    label: "Handlee",
    cssFamily: "var(--font-handlee), cursive",
  },
  {
    id: "kalam",
    label: "Kalam",
    cssFamily: "var(--font-kalam), cursive",
  },
  {
    id: "la-belle-aurore",
    label: "La Belle Aurore",
    cssFamily: "var(--font-la-belle-aurore), cursive",
  },
  {
    id: "nanum-brush-script",
    label: "Nanum Brush Script",
    cssFamily: "var(--font-nanum-brush-script), cursive",
  },
  {
    id: "nothing-you-could-do",
    label: "Nothing You Could Do",
    cssFamily: "var(--font-nothing-you-could-do), cursive",
  },
  {
    id: "square-peg",
    label: "Square Peg",
    cssFamily: "var(--font-square-peg), cursive",
  },
  {
    id: "swanky-and-moo-moo",
    label: "Swanky and Moo Moo",
    cssFamily: "var(--font-swanky-and-moo-moo), cursive",
  },
];

export const editorFontDefinitionMap = Object.fromEntries(
  editorFontDefinitions.map((font) => [font.id, font]),
) as Record<EditorTextFontFamily, EditorFontDefinition>;
