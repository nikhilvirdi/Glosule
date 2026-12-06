export const palette = {
  yellow: {
    swatch: "#daa400",
    darkSwatch: "#ffda55",
    light: "#f9c429",
    dark: "#76601d",
  },
  orange: {
    swatch: "#e38624",
    darkSwatch: "#ffd0a0",
    light: "#ffb64d",
    dark: "#895629",
  },
  coral: {
    swatch: "#e06a57",
    darkSwatch: "#ffcbc1",
    light: "#ffafa2",
    dark: "#8f5047",
  },
  pink: {
    swatch: "#d45c9e",
    darkSwatch: "#f8cce4",
    light: "#ffabd0",
    dark: "#8b516f",
  },
  lavender: {
    swatch: "#9e83cb",
    darkSwatch: "#ddd0f7",
    light: "#c4bbff",
    dark: "#715a87",
  },
  blue: {
    swatch: "#628de1",
    darkSwatch: "#cbd8f9",
    light: "#9ec6ff",
    dark: "#496196",
  },
  sky: {
    swatch: "#399fcb",
    darkSwatch: "#aedefb",
    light: "#6dcfff",
    dark: "#3a657c",
  },
  teal: {
    swatch: "#249e8a",
    darkSwatch: "#abe4da",
    light: "#5dd6bc",
    dark: "#376963",
  },
  green: {
    swatch: "#50a66a",
    darkSwatch: "#bae3b6",
    light: "#78d880",
    dark: "#4c6a46",
  },
  lime: {
    swatch: "#8ead31",
    darkSwatch: "#cee37a",
    light: "#a7d545",
    dark: "#60642e",
  },
} as const;
export type ColorId = keyof typeof palette;
export const colors = Object.keys(palette) as ColorId[];
