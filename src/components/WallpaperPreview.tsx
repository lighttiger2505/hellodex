import { useEffect, useState } from "react"
import { Button } from "#/components/ui/button"
import { drawWallpaper, type WallpaperInput } from "#/lib/draw"

export function WallpaperPreview(
  props: WallpaperInput & { showGuide: boolean; onShowGuideChange: (show: boolean) => void },
) {
  const { meta, content, settings, size, showGuide, onShowGuideChange } = props
  const [url, setUrl] = useState<string>()

  useEffect(() => {
    let cancelled = false
    const frame = requestAnimationFrame(async () => {
      await document.fonts.ready
      if (cancelled) return
      const canvas = document.createElement("canvas")
      drawWallpaper(canvas, { meta, content, settings, size })
      canvas.toBlob((blob) => {
        if (blob && !cancelled) setUrl(URL.createObjectURL(blob))
      }, "image/png")
    })
    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
    }
  }, [meta, content, settings, size])

  useEffect(() => {
    if (url) return () => URL.revokeObjectURL(url)
  }, [url])

  const guide =
    "pointer-events-none absolute inset-x-0 flex items-center justify-center border-dashed border-white/70 bg-black/25 text-xs text-white text-shadow-sm"

  return (
    <section aria-label="プレビュー" className="flex flex-col items-center gap-3">
      <div
        className="relative h-[min(72vh,720px)] max-w-full overflow-hidden rounded-[34px] bg-black shadow-2xl"
        style={{ aspectRatio: size.width / size.height }}
      >
        {/* An <img>, not a <canvas>, so that a long press can save it. */}
        {url && <img src={url} alt={`${meta.name}の壁紙プレビュー`} className="block size-full" />}
        {showGuide && (
          <>
            <div
              className={`${guide} top-0 border-b-[1.5px]`}
              style={{ height: `${settings.topPercent}%` }}
            >
              時計エリア（空けておく）
            </div>
            <div
              className={`${guide} bottom-0 border-t-[1.5px]`}
              style={{ height: `${settings.bottomPercent}%` }}
            >
              ボタンエリア
            </div>
          </>
        )}
      </div>
      <Button
        variant="outline"
        className="h-11 rounded-full px-5"
        onClick={() => onShowGuideChange(!showGuide)}
      >
        {showGuide ? "ガイド線を隠す" : "ガイド線を表示"}
      </Button>
      <p className="text-muted-foreground max-w-[420px] text-center text-[13px]">
        プレビュー画像を長押しして「写真に保存」。写真アプリから壁紙に設定できます。ガイド線は画像に入りません。
      </p>
    </section>
  )
}
