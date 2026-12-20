import { readdirSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { DEVICES } from "./devices.ts"
import { LANGUAGES, loadPhrases } from "./languages.ts"
import { PHRASE_CATEGORIES, PHRASES } from "./phrases.ts"
import { REGIONS } from "./regions.ts"
import { THEMES } from "./themes.ts"

const unique = (ids: readonly string[]) => new Set(ids).size === ids.length

describe("data", () => {
  it("has no duplicate ids", () => {
    expect(unique(LANGUAGES.map((l) => l.id))).toBe(true)
    expect(unique(PHRASES.map((p) => p.key))).toBe(true)
    expect(unique(PHRASE_CATEGORIES.map((c) => c.id))).toBe(true)
    expect(unique(REGIONS.map((r) => r.id))).toBe(true)
    expect(unique(DEVICES.map((d) => d.id))).toBe(true)
    expect(unique(THEMES.map((t) => t.id))).toBe(true)
  })

  it("has exactly 8 default phrases", () => {
    expect(PHRASES.filter((p) => p.isDefault)).toHaveLength(8)
  })

  it("has a language file for every language and nothing else", () => {
    const files = readdirSync(new URL("./languages", import.meta.url)).map((f) =>
      f.replace(/\.ts$/, ""),
    )
    expect(files.sort()).toEqual(LANGUAGES.map((l) => l.id).sort())
  })

  it("uses #rrggbb colors", () => {
    for (const l of LANGUAGES) expect(l.color, l.id).toMatch(/^#[0-9a-f]{6}$/i)
  })

  describe.each(LANGUAGES.map((l) => l.id))("%s", (id) => {
    it("has every default phrase (null allowed) and no empty text", async () => {
      const { phrases } = await loadPhrases(id)
      for (const { key } of PHRASES.filter((p) => p.isDefault)) {
        expect(phrases, `${id}.${key}`).toHaveProperty(key)
      }
      for (const [key, text] of Object.entries(phrases)) {
        if (text === null) continue
        expect(text.local.trim(), `${id}.${key}.local`).not.toBe("")
        expect(text.kana.trim(), `${id}.${key}.kana`).not.toBe("")
      }
    })
  })
})
