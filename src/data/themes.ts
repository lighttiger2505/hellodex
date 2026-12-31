export type Palette = {
  bg: readonly [string, string]
  ink: string
  mute: string
  acc: string
  line: string
}

// A theme without a palette ("country") is generated from the language's color.
export type Theme = { id: string; name: string; palette?: Palette }

export const THEMES = [
  { id: "country", name: "国の色" },
  {
    id: "night",
    name: "夜",
    palette: {
      bg: ["#0b1220", "#1a2740"],
      ink: "#f3f5f8",
      mute: "#9fb0c8",
      acc: "#7dd3fc",
      line: "rgba(255,255,255,.14)",
    },
  },
  {
    id: "paper",
    name: "白",
    palette: {
      bg: ["#faf8f3", "#eee9de"],
      ink: "#16181c",
      mute: "#6b6f76",
      acc: "#b4231d",
      line: "rgba(0,0,0,.12)",
    },
  },
  {
    id: "black",
    name: "黒",
    palette: {
      bg: ["#000", "#000"],
      ink: "#fff",
      mute: "#8c8c8c",
      acc: "#ffd54a",
      line: "rgba(255,255,255,.16)",
    },
  },
] as const satisfies readonly Theme[]

export type ThemeId = (typeof THEMES)[number]["id"]
