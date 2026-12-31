import type { PhraseKey } from "./phrases.ts"
import type { RegionId } from "./regions.ts"

export type PhraseText = { local: string; kana: string }

export type LanguagePhrases = {
  // Shown under the phrases, e.g. the polite particles of Thai.
  note?: string
  // A PhraseText: shown. null: not used in this language. No key: not translated yet (hidden).
  phrases: Partial<Record<PhraseKey, PhraseText | null>>
}

export type LanguageMeta = {
  // Used in the URL (/th), so never change an existing id. ISO 3166-1 country code.
  id: string
  name: string
  flag: string
  native: string
  // Base color of the "country" theme.
  color: string
  region: RegionId
}

// Only what the destination picker needs. Translations live in ./languages/<id>.ts.
export const LANGUAGES = [
  {
    id: "us",
    name: "アメリカ",
    flag: "🇺🇸",
    native: "English",
    color: "#1f3a8a",
    region: "north-america",
  },
  { id: "kr", name: "韓国", flag: "🇰🇷", native: "한국어", color: "#0e4a8a", region: "east-asia" },
  { id: "cn", name: "中国", flag: "🇨🇳", native: "普通话", color: "#a3161c", region: "east-asia" },
  {
    id: "tw",
    name: "台湾",
    flag: "🇹🇼",
    native: "華語（繁體）",
    color: "#14532d",
    region: "east-asia",
  },
  {
    id: "th",
    name: "タイ",
    flag: "🇹🇭",
    native: "ภาษาไทย",
    color: "#2d2a7a",
    region: "southeast-asia",
  },
  {
    id: "vn",
    name: "ベトナム",
    flag: "🇻🇳",
    native: "Tiếng Việt",
    color: "#9b1c1c",
    region: "southeast-asia",
  },
  {
    id: "id",
    name: "インドネシア",
    flag: "🇮🇩",
    native: "Bahasa Indonesia",
    color: "#7f1d1d",
    region: "southeast-asia",
  },
  {
    id: "fr",
    name: "フランス",
    flag: "🇫🇷",
    native: "Français",
    color: "#1e3a8a",
    region: "europe",
  },
  { id: "es", name: "スペイン", flag: "🇪🇸", native: "Español", color: "#9a3412", region: "europe" },
  {
    id: "it",
    name: "イタリア",
    flag: "🇮🇹",
    native: "Italiano",
    color: "#166534",
    region: "europe",
  },
  { id: "de", name: "ドイツ", flag: "🇩🇪", native: "Deutsch", color: "#27272a", region: "europe" },
  {
    id: "fi",
    name: "フィンランド",
    flag: "🇫🇮",
    native: "Suomi",
    color: "#16357a",
    region: "europe",
  },
  {
    id: "ge",
    name: "ジョージア",
    flag: "🇬🇪",
    native: "ქართული",
    color: "#8f1118",
    region: "europe",
  },
] as const satisfies readonly LanguageMeta[]

export type LangId = (typeof LANGUAGES)[number]["id"]

// Loads one language file on demand, so adding languages does not grow the main bundle.
export async function loadPhrases(id: LangId): Promise<LanguagePhrases> {
  const mod = (await import(`./languages/${id}.ts`)) as { default: LanguagePhrases }
  return mod.default
}
