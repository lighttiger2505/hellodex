import { isInAppBrowser, type Platform } from "#/lib/platform"

export type SaveResult = "saved" | "cancelled" | "failed"

// url is an object URL of the file. Call this directly from a click handler: browsers open
// the share sheet only right after a user action.
export async function saveImage(file: File, url: string, platform: Platform): Promise<SaveResult> {
  // Only the share sheet of iOS can save to the photo library. On other platforms it just
  // sends the image to another app, so they download the file instead.
  if (platform === "ios" && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] })
      return "saved"
    } catch (error) {
      const name = error instanceof DOMException ? error.name : ""
      // AbortError: closed by the user. InvalidStateError: the sheet is already open.
      if (name === "AbortError" || name === "InvalidStateError") return "cancelled"
    }
  }
  if (isInAppBrowser(navigator.userAgent, platform)) return "failed"
  const link = document.createElement("a")
  link.href = url
  link.download = file.name
  link.click()
  return "saved"
}
