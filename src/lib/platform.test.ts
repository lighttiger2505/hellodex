import { describe, expect, it } from "vitest"
import { detectPlatform } from "./platform"

const MAC = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Safari/605.1.15"

describe("detectPlatform", () => {
  it.each([
    ["ios", "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) Safari/604.1", 5],
    ["ios", MAC, 5], // iPad
    ["android", "Mozilla/5.0 (Linux; Android 10; K) Chrome/140.0.0.0 Mobile Safari/537.36", 5],
    ["desktop", MAC, 0],
    ["desktop", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140.0.0.0", 10],
  ])("returns %s for %s (%d touch points)", (expected, userAgent, maxTouchPoints) => {
    expect(detectPlatform({ userAgent, maxTouchPoints })).toBe(expected)
  })
})
