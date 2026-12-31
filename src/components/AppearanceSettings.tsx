import { useId } from "react"
import { Chip } from "#/components/Chip"
import { Card } from "#/components/ui/card"
import { Checkbox } from "#/components/ui/checkbox"
import { Label } from "#/components/ui/label"
import { NativeSelect, NativeSelectOption } from "#/components/ui/native-select"
import { DEVICES, type DeviceId } from "#/data/devices.ts"
import { THEMES } from "#/data/themes.ts"
import { BOTTOM_RANGE, TOP_RANGE, type WallpaperSettings } from "#/lib/storage"

export function AppearanceSettings(props: {
  settings: WallpaperSettings
  onChange: (patch: Partial<WallpaperSettings>) => void
  deviceId: DeviceId
  onDeviceChange: (id: DeviceId) => void
}) {
  const { settings, onChange, deviceId, onDeviceChange } = props
  const deviceSelectId = useId()

  return (
    <Card className="gap-4 p-4">
      <h2 className="text-[15px] font-bold">見た目</h2>
      <div role="group" aria-label="テーマ" className="flex flex-wrap gap-2">
        {THEMES.map((theme) => (
          <Chip
            key={theme.id}
            pressed={settings.themeId === theme.id}
            onPressedChange={() => onChange({ themeId: theme.id })}
          >
            {theme.name}
          </Chip>
        ))}
      </div>
      <div className="grid gap-1.5 *:data-[slot=native-select-wrapper]:w-full">
        <Label htmlFor={deviceSelectId} className="text-muted-foreground font-normal">
          機種サイズ
        </Label>
        {/* 16px text, because iOS zooms in on smaller form fields. */}
        <NativeSelect
          id={deviceSelectId}
          className="h-11 text-base"
          value={deviceId}
          onChange={(e) => {
            const device = DEVICES.find((d) => d.id === e.target.value)
            if (device) onDeviceChange(device.id)
          }}
        >
          {DEVICES.map((d) => (
            <NativeSelectOption key={d.id} value={d.id}>
              {d.name}（{d.width}×{d.height}）
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </div>
      <div className="grid gap-2">
        <PercentSlider
          label="上の余白"
          range={TOP_RANGE}
          value={settings.topPercent}
          onChange={(topPercent) => onChange({ topPercent })}
        />
        <PercentSlider
          label="下の余白"
          range={BOTTOM_RANGE}
          value={settings.bottomPercent}
          onChange={(bottomPercent) => onChange({ bottomPercent })}
        />
      </div>
      <div>
        <CheckboxRow
          label="カタカナ読みを表示"
          checked={settings.showKana}
          onChange={(showKana) => onChange({ showKana })}
        />
        <CheckboxRow
          label="日本語訳を表示"
          checked={settings.showJapanese}
          onChange={(showJapanese) => onChange({ showJapanese })}
        />
      </div>
    </Card>
  )
}

function PercentSlider(props: {
  label: string
  range: { min: number; max: number }
  value: number
  onChange: (value: number) => void
}) {
  const id = useId()
  return (
    <div className="grid grid-cols-[5em_minmax(0,1fr)_3em] items-center gap-2 text-sm">
      <label htmlFor={id}>{props.label}</label>
      <input
        id={id}
        type="range"
        min={props.range.min}
        max={props.range.max}
        value={props.value}
        onChange={(e) => props.onChange(e.target.valueAsNumber)}
        className="accent-primary h-9 w-full"
      />
      <output htmlFor={id} className="text-muted-foreground text-end">
        {props.value}%
      </output>
    </div>
  )
}

function CheckboxRow(props: {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  const id = useId()
  return (
    <div className="flex items-center gap-2">
      <Checkbox
        id={id}
        className="size-5"
        checked={props.checked}
        onCheckedChange={(checked) => props.onChange(checked === true)}
      />
      <Label htmlFor={id} className="min-h-10 flex-1 font-normal">
        {props.label}
      </Label>
    </div>
  )
}
