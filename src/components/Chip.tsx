import { Toggle } from "#/components/ui/toggle"

export function Chip(props: {
  pressed: boolean
  onPressedChange: (pressed: boolean) => void
  children: React.ReactNode
}) {
  return (
    <Toggle
      {...props}
      className="border-border data-[state=on]:border-foreground data-[state=on]:bg-foreground data-[state=on]:text-background h-auto min-h-10 rounded-full border px-3 py-1.5 font-normal"
    />
  )
}
