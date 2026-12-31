import { describe, expect, it } from "vitest"
import { availableRows, darken, layoutRows, resolvePalette } from "./draw"

describe("availableRows", () => {
  it("skips null and missing phrases and follows the PHRASES order", () => {
    const text = { local: "a", kana: "b" }
    const rows = availableRows({ phrases: { thanks: text, sorry: null, hello: text } })
    expect(rows.map((r) => r.key)).toEqual(["hello", "thanks"])
  })
})

describe("palette", () => {
  it("darkens each channel", () => {
    expect(darken("#ff8000", 0.5)).toBe("rgb(128,64,0)")
  })

  it("uses the language color only for the country theme", () => {
    expect(resolvePalette("country", "#ffffff").bg).toEqual(["rgb(217,217,217)", "rgb(97,97,97)"])
    expect(resolvePalette("black", "#ffffff").bg).toEqual(["#000", "#000"])
  })
})

describe("layoutRows", () => {
  const base = { width: 1000, height: 1600, count: 8, showJapanese: true }

  it("splits the height evenly and caps the text size", () => {
    expect(layoutRows(base)).toMatchObject({ rowHeight: 200, unit: 200 })
    expect(layoutRows({ ...base, count: 2 })).toMatchObject({ rowHeight: 800, unit: 210 })
  })

  it("gives the label column to the text when Japanese is hidden", () => {
    expect(layoutRows(base).textWidth).toBeCloseTo(560)
    expect(layoutRows({ ...base, showJapanese: false })).toMatchObject({ labelWidth: 0, textX: 75 })
  })

  it("does not divide by zero without rows", () => {
    expect(layoutRows({ ...base, count: 0 }).rowHeight).toBe(1600)
  })
})
