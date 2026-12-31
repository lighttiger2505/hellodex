// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { saveImage } from "./save"

const file = new File(["x"], "hellodex-th-1179x2556.png", { type: "image/png" })
const share = vi.fn<(data?: ShareData) => Promise<void>>()
const canShare = vi.fn<(data?: ShareData) => boolean>()
let downloads: string[] = []

const SAFARI =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1"
const LINE_IOS =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Safari Line/14.0.0"
const WEBVIEW_ANDROID =
  "Mozilla/5.0 (Linux; Android 15; Pixel 9 Build/AP3A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/130.0.0.0 Mobile Safari/537.36 Instagram 350.0.0"

beforeEach(() => {
  downloads = []
  share.mockReset().mockResolvedValue()
  canShare.mockReset().mockReturnValue(true)
  Object.assign(navigator, { share, canShare })
  vi.spyOn(navigator, "userAgent", "get").mockReturnValue(SAFARI)
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
    this: HTMLAnchorElement,
  ) {
    downloads.push(`${this.download} ${this.href}`)
  })
})
afterEach(() => vi.restoreAllMocks())

const DOWNLOADED = ["hellodex-th-1179x2556.png blob:x"]

describe("saveImage", () => {
  it("opens the share sheet on iOS", async () => {
    expect(await saveImage(file, "blob:x", "ios")).toBe("saved")
    expect(share).toHaveBeenCalledWith({ files: [file] })
    expect(downloads).toEqual([])
  })

  it.each(["AbortError", "InvalidStateError"])("does nothing more on %s", async (name) => {
    share.mockRejectedValue(new DOMException("", name))
    expect(await saveImage(file, "blob:x", "ios")).toBe("cancelled")
    expect(downloads).toEqual([])
  })

  it("downloads when sharing fails or is not supported on iOS", async () => {
    share.mockRejectedValue(new DOMException("", "NotAllowedError"))
    expect(await saveImage(file, "blob:x", "ios")).toBe("saved")
    expect(downloads).toEqual(DOWNLOADED)

    downloads = []
    canShare.mockReturnValue(false)
    expect(await saveImage(file, "blob:x", "ios")).toBe("saved")
    expect(downloads).toEqual(DOWNLOADED)
  })

  it("fails in in-app browsers, which may ignore downloads", async () => {
    const userAgent = vi.spyOn(navigator, "userAgent", "get")
    userAgent.mockReturnValue(WEBVIEW_ANDROID)
    expect(await saveImage(file, "blob:x", "android")).toBe("failed")

    userAgent.mockReturnValue(LINE_IOS)
    expect(await saveImage(file, "blob:x", "ios")).toBe("saved") // the share sheet still works
    canShare.mockReturnValue(false)
    expect(await saveImage(file, "blob:x", "ios")).toBe("failed")
    expect(downloads).toEqual([])
  })

  it.each(["android", "desktop"] as const)("always downloads on %s", async (platform) => {
    expect(await saveImage(file, "blob:x", platform)).toBe("saved")
    expect(share).not.toHaveBeenCalled()
    expect(downloads).toEqual(DOWNLOADED)
  })
})
