// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { saveImage } from "./save"

const file = new File(["x"], "hellodex-th-1179x2556.png", { type: "image/png" })
const share = vi.fn<(data?: ShareData) => Promise<void>>()
const canShare = vi.fn<(data?: ShareData) => boolean>()
let downloads: string[] = []

beforeEach(() => {
  downloads = []
  share.mockReset().mockResolvedValue()
  canShare.mockReset().mockReturnValue(true)
  Object.assign(navigator, { share, canShare })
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

  it.each(["android", "desktop"] as const)("always downloads on %s", async (platform) => {
    expect(await saveImage(file, "blob:x", platform)).toBe("saved")
    expect(share).not.toHaveBeenCalled()
    expect(downloads).toEqual(DOWNLOADED)
  })
})
