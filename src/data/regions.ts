// Display order of region headings on the destination picker.
export const REGIONS = [
  { id: "east-asia", name: "東アジア" },
  { id: "southeast-asia", name: "東南アジア" },
  { id: "europe", name: "ヨーロッパ" },
  { id: "north-america", name: "北米" },
] as const satisfies readonly { id: string; name: string }[]

export type RegionId = (typeof REGIONS)[number]["id"]
