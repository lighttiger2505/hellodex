// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest"
import {
  DEFAULT_COMMON,
  DEFAULT_SETTINGS,
  loadState,
  parseState,
  saveCommon,
  saveEntry,
} from "./storage"

const empty = { version: 1, common: DEFAULT_COMMON, entries: {} }

describe("parseState", () => {
  it.each([null, "", "{", "null", "[]", "1", '{"common":null,"entries":3}'])(
    "falls back to the defaults for %j",
    (json) => {
      expect(parseState(json)).toEqual(empty)
    },
  )

  it("resets only the broken fields", () => {
    const entry = {
      phrases: ["thanks", "removed", "hello"],
      themeId: "nope",
      topPercent: 99,
      bottomPercent: 20,
      showKana: false,
      showJapanese: "yes",
      updatedAt: "2026-01-02T03:04:05.000Z",
    }
    const state = parseState(
      JSON.stringify({
        common: { deviceId: "x", showGuide: false },
        entries: { th: entry, zz: entry },
      }),
    )
    expect(state).toEqual({
      version: 1,
      common: { deviceId: DEFAULT_COMMON.deviceId, showGuide: false },
      entries: {
        th: {
          ...DEFAULT_SETTINGS,
          phrases: ["hello", "thanks"],
          bottomPercent: 20,
          showKana: false,
          updatedAt: "2026-01-02T03:04:05.000Z",
        },
      },
    })
  })

  it("keeps an empty phrase list", () => {
    expect(parseState('{"entries":{"th":{"phrases":[]}}}').entries.th?.phrases).toEqual([])
  })
})

describe("save", () => {
  beforeEach(() => localStorage.clear())

  it("keeps the settings of each language and the common ones apart", () => {
    saveEntry("th", { themeId: "night" })
    saveEntry("fi", { showKana: false })
    saveCommon({ deviceId: "iphone-se", showGuide: false })
    const state = loadState()
    expect(state.common).toEqual({ deviceId: "iphone-se", showGuide: false })
    expect(state.entries.th).toMatchObject({ themeId: "night", showKana: true })
    expect(state.entries.fi).toMatchObject({ themeId: "country", showKana: false })
  })

  it("changes only the given fields", () => {
    saveCommon({ deviceId: "pixel-9-pro" })
    saveCommon({ showGuide: false })
    saveEntry("th", { themeId: "night" })
    saveEntry("th", { topPercent: 40 })
    const state = loadState()
    expect(state.common).toEqual({ deviceId: "pixel-9-pro", showGuide: false })
    expect(state.entries.th).toMatchObject({ themeId: "night", topPercent: 40 })
  })
})
