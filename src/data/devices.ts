export type Device = { id: string; name: string; width: number; height: number }

// Saved settings refer to a device by id, so never change an existing id.
export const DEVICES = [
  { id: "iphone-16", name: "iPhone 16 / 15 / 14 Pro", width: 1179, height: 2556 },
  { id: "iphone-16-pro", name: "iPhone 16 Pro", width: 1206, height: 2622 },
  { id: "iphone-16-pro-max", name: "iPhone 16 Pro Max", width: 1320, height: 2868 },
  { id: "iphone-15-pro-max", name: "iPhone 15 Pro Max / 16 Plus", width: 1290, height: 2796 },
  { id: "iphone-13", name: "iPhone 13 / 14", width: 1170, height: 2532 },
  { id: "iphone-se", name: "iPhone SE", width: 750, height: 1334 },
  { id: "android-fhd", name: "Android（FHD+ 20:9）", width: 1080, height: 2400 },
  { id: "pixel-9-pro", name: "Pixel 9 Pro", width: 1280, height: 2856 },
] as const satisfies readonly Device[]

export type DeviceId = (typeof DEVICES)[number]["id"]
