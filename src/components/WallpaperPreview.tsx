import { useEffect, useRef, useState } from "react"
import { SetWallpaperDialog } from "#/components/SetWallpaperDialog"
import { Button } from "#/components/ui/button"
import { drawWallpaper, type WallpaperInput } from "#/lib/draw"
import { detectPlatform, type Platform } from "#/lib/platform"
import { saveImage } from "#/lib/save"

export function WallpaperPreview(
  props: WallpaperInput & { showGuide: boolean; onShowGuideChange: (show: boolean) => void },
) {
  const { meta, content, settings, size, showGuide, onShowGuideChange } = props
  const [image, setImage] = useState<{ file: File; url: string; input: WallpaperInput }>()
  const [guide, setGuide] = useState<{ open: boolean; platform: Platform }>({
    open: false,
    platform: "ios",
  })
  const saveButtonRef = useRef<HTMLButtonElement>(null)
  const [saveFailed, setSaveFailed] = useState(false)

  // One reused canvas: iOS Safari limits the total canvas memory of a page.
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const drawnRef = useRef(0)
  const shownRef = useRef(0)

  useEffect(() => {
    let cancelled = false
    const frame = requestAnimationFrame(async () => {
      await document.fonts.ready
      if (cancelled) return
      const canvas = (canvasRef.current ??= document.createElement("canvas"))
      const input = { meta, content, settings, size }
      drawWallpaper(canvas, input)
      const drawn = ++drawnRef.current
      canvas.toBlob((blob) => {
        // Show every finished image, even if the settings changed meanwhile, so that the
        // preview keeps moving while a slider is dragged. Only older images are skipped.
        if (!blob || drawn < shownRef.current) return
        shownRef.current = drawn
        const name = `hellodex-${meta.id}-${size.width}x${size.height}.png`
        const file = new File([blob], name, { type: "image/png" })
        setImage({ file, url: URL.createObjectURL(file), input })
      }, "image/png")
    })
    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
    }
  }, [meta, content, settings, size])

  // Ignore images that finish after leaving the page.
  useEffect(() => {
    shownRef.current = 0
    return () => {
      shownRef.current = Infinity
    }
  }, [])

  useEffect(() => {
    if (image) return () => URL.revokeObjectURL(image.url)
  }, [image])

  // While a new image is being made, the shown one still has the previous settings.
  const upToDate =
    image?.input.meta === meta &&
    image.input.content === content &&
    image.input.settings === settings &&
    image.input.size === size

  const handleSave = async () => {
    if (!image) return
    const platform = detectPlatform(navigator)
    const result = await saveImage(image.file, image.url, platform)
    setSaveFailed(result === "failed")
    if (result === "saved") setGuide({ open: true, platform })
  }

  const guideArea =
    "pointer-events-none absolute inset-x-0 flex items-center justify-center border-dashed border-white/70 bg-black/25 text-xs text-white text-shadow-sm"

  return (
    <section aria-label="プレビュー" className="flex flex-col items-center gap-3">
      <div
        className="relative h-[min(72vh,720px)] max-w-full overflow-hidden rounded-[34px] bg-black shadow-2xl"
        style={{ aspectRatio: size.width / size.height }}
      >
        {/* An <img>, not a <canvas>, so that a long press can save it. */}
        {image && (
          <img src={image.url} alt={`${meta.name}の壁紙プレビュー`} className="block size-full" />
        )}
        {showGuide && (
          <>
            <div
              className={`${guideArea} top-0 border-b-[1.5px]`}
              style={{ height: `${settings.topPercent}%` }}
            >
              時計エリア（空けておく）
            </div>
            <div
              className={`${guideArea} bottom-0 border-t-[1.5px]`}
              style={{ height: `${settings.bottomPercent}%` }}
            >
              ボタンエリア
            </div>
          </>
        )}
      </div>
      <div className="flex flex-wrap justify-center gap-2.5">
        <Button
          ref={saveButtonRef}
          className="h-11 rounded-full px-5"
          disabled={!upToDate}
          onClick={handleSave}
        >
          画像を保存
        </Button>
        <Button
          variant="outline"
          className="h-11 rounded-full px-5"
          onClick={() => onShowGuideChange(!showGuide)}
        >
          {showGuide ? "ガイド線を隠す" : "ガイド線を表示"}
        </Button>
      </div>
      <p role="status" className="text-muted-foreground max-w-[420px] text-center text-[13px]">
        {saveFailed
          ? "この画面では直接保存できません。プレビュー画像を長押しして写真に保存するか、Safari や Chrome で開き直してください。"
          : "保存できない場合は、プレビュー画像を長押しして写真に保存してください。ガイド線は画像に入りません。"}
      </p>
      <SetWallpaperDialog
        {...guide}
        onCloseAutoFocus={() => saveButtonRef.current?.focus()}
        onOpenChange={(open) => setGuide({ ...guide, open })}
      />
    </section>
  )
}
