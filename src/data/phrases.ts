// Display order of category headings in the phrase picker.
export const PHRASE_CATEGORIES = [
  { id: "greeting", name: "あいさつ" },
  { id: "shopping", name: "買い物" },
  { id: "dining", name: "食事" },
  { id: "trouble", name: "困ったとき" },
] as const satisfies readonly { id: string; name: string }[]

export type PhraseCategory = (typeof PHRASE_CATEGORIES)[number]["id"]

export type Phrase = {
  key: string
  label: string
  category: PhraseCategory
  // Turned on for a destination that has no saved settings yet.
  isDefault: boolean
}

// The array order is the display order (in the picker and on the wallpaper).
export const PHRASES = [
  { key: "hello", label: "こんにちは", category: "greeting", isDefault: true },
  { key: "thanks", label: "ありがとう", category: "greeting", isDefault: true },
  { key: "excuse", label: "すみません（呼びかけ）", category: "greeting", isDefault: true },
  { key: "sorry", label: "ごめんなさい", category: "greeting", isDefault: false },
  { key: "please", label: "お願いします", category: "greeting", isDefault: false },
  { key: "yes", label: "はい", category: "greeting", isDefault: true },
  { key: "no", label: "いいえ", category: "greeting", isDefault: true },
  { key: "bye", label: "さようなら", category: "greeting", isDefault: false },
  { key: "howmuch", label: "いくらですか？", category: "shopping", isDefault: true },
  { key: "toilet", label: "トイレはどこ？", category: "trouble", isDefault: true },
  { key: "check", label: "お会計お願いします", category: "dining", isDefault: true },
  { key: "delicious", label: "おいしい！", category: "dining", isDefault: false },
  { key: "english", label: "英語は話せますか？", category: "trouble", isDefault: false },
  { key: "cheers", label: "乾杯！", category: "dining", isDefault: false },
  { key: "nounder", label: "わかりません", category: "trouble", isDefault: false },
] as const satisfies readonly Phrase[]

export type PhraseKey = (typeof PHRASES)[number]["key"]
