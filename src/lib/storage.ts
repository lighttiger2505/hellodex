import { DEVICES, type DeviceId } from "#/data/devices.ts"
import { LANGUAGES, type LangId } from "#/data/languages.ts"
import { PHRASES, type PhraseKey } from "#/data/phrases.ts"
import { THEMES, type ThemeId } from "#/data/themes.ts"

const STORAGE_KEY = "hellodex:v1"

export const TOP_RANGE = { min: 10, max: 45 }
export const BOTTOM_RANGE = { min: 4, max: 30 }

export type WallpaperSettings = {
  phrases: PhraseKey[]
  themeId: ThemeId
  topPercent: number
  bottomPercent: number
  showKana: boolean
  showJapanese: boolean
}

// updatedAt (ISO 8601) lets a future sync pick the newer side.
export type WallpaperEntry = WallpaperSettings & { updatedAt: string }

export type CommonSettings = { deviceId: DeviceId; showGuide: boolean }

export type StoredState = {
  version: 1
  common: CommonSettings
  entries: Partial<Record<LangId, WallpaperEntry>>
}

export const DEFAULT_PHRASES: PhraseKey[] = PHRASES.filter((p) => p.isDefault).map((p) => p.key)

export const DEFAULT_SETTINGS: WallpaperSettings = {
  phrases: DEFAULT_PHRASES,
  themeId: "country",
  topPercent: 30,
  bottomPercent: 10,
  showKana: true,
  showJapanese: true,
}

export const DEFAULT_COMMON: CommonSettings = { deviceId: DEVICES[0].id, showGuide: true }

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {}
}

function asBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback
}

function asPercent(value: unknown, range: { min: number; max: number }, fallback: number): number {
  return typeof value === "number" && value >= range.min && value <= range.max ? value : fallback
}

function parseEntry(value: unknown): WallpaperEntry {
  const raw = asRecord(value)
  const saved: unknown[] | null = Array.isArray(raw.phrases) ? raw.phrases : null
  return {
    phrases: saved
      ? PHRASES.map((p) => p.key).filter((key) => saved.includes(key))
      : DEFAULT_SETTINGS.phrases,
    themeId: THEMES.find((t) => t.id === raw.themeId)?.id ?? DEFAULT_SETTINGS.themeId,
    topPercent: asPercent(raw.topPercent, TOP_RANGE, DEFAULT_SETTINGS.topPercent),
    bottomPercent: asPercent(raw.bottomPercent, BOTTOM_RANGE, DEFAULT_SETTINGS.bottomPercent),
    showKana: asBoolean(raw.showKana, DEFAULT_SETTINGS.showKana),
    showJapanese: asBoolean(raw.showJapanese, DEFAULT_SETTINGS.showJapanese),
    // An unknown date counts as the oldest, so it never wins over a valid one.
    updatedAt:
      typeof raw.updatedAt === "string" && !Number.isNaN(Date.parse(raw.updatedAt))
        ? raw.updatedAt
        : new Date(0).toISOString(),
  }
}

// Broken or unknown values fall back to the default one by one.
export function parseState(json: string | null): StoredState {
  let raw: Record<string, unknown> = {}
  try {
    raw = asRecord(JSON.parse(json ?? "{}"))
  } catch {
    // Broken JSON: start from the defaults.
  }
  const common = asRecord(raw.common)
  const rawEntries = asRecord(raw.entries)
  const entries: StoredState["entries"] = {}
  for (const { id } of LANGUAGES) {
    if (rawEntries[id]) entries[id] = parseEntry(rawEntries[id])
  }
  return {
    version: 1,
    common: {
      deviceId: DEVICES.find((d) => d.id === common.deviceId)?.id ?? DEFAULT_COMMON.deviceId,
      showGuide: asBoolean(common.showGuide, DEFAULT_COMMON.showGuide),
    },
    entries,
  }
}

export function loadState(): StoredState {
  try {
    return parseState(localStorage.getItem(STORAGE_KEY))
  } catch {
    return parseState(null) // Storage is blocked.
  }
}

function saveState(state: StoredState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Storage is blocked or full: the page still works, only without saving.
  }
}

// Both savers merge only the changed fields into the stored state, to keep what another
// tab has saved.
export function saveEntry(id: LangId, patch: Partial<WallpaperSettings>) {
  const state = loadState()
  state.entries[id] = {
    ...DEFAULT_SETTINGS,
    ...state.entries[id],
    ...patch,
    updatedAt: new Date().toISOString(),
  }
  saveState(state)
}

export function saveCommon(patch: Partial<CommonSettings>) {
  const state = loadState()
  saveState({ ...state, common: { ...state.common, ...patch } })
}
