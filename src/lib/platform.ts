export type Platform = "ios" | "android" | "desktop"

export function detectPlatform(nav: Pick<Navigator, "userAgent" | "maxTouchPoints">): Platform {
  if (/android/i.test(nav.userAgent)) return "android"
  if (/iphone|ipad|ipod/i.test(nav.userAgent)) return "ios"
  // Safari on iPad reports itself as a Mac, but no Mac has a touch screen.
  if (/macintosh/i.test(nav.userAgent) && nav.maxTouchPoints > 1) return "ios"
  return "desktop"
}

// Browsers built into apps such as LINE or Instagram. Many of them ignore downloads without
// an error. Android marks them with "; wv"; on iOS only real browsers send "Safari/".
export function isInAppBrowser(userAgent: string, platform: Platform): boolean {
  if (platform === "android") return /; wv\)/.test(userAgent)
  return platform === "ios" && !userAgent.includes("Safari/")
}
