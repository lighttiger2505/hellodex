import type { LanguageMeta, LanguagePhrases, PhraseText } from "#/data/languages.ts"
import { PHRASES, type PhraseKey } from "#/data/phrases.ts"
import { THEMES, type Palette, type Theme, type ThemeId } from "#/data/themes.ts"
import type { WallpaperSettings } from "#/lib/storage"

const FONT_FAMILY =
  '"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP","Noto Sans","Noto Sans Thai","Noto Sans Georgian",system-ui,sans-serif'

export type WallpaperInput = {
  meta: LanguageMeta
  content: LanguagePhrases
  settings: WallpaperSettings
  size: { width: number; height: number }
}

type Row = { key: PhraseKey; label: string; text: PhraseText }

// Phrases that this language has, in display order.
export function availableRows(content: LanguagePhrases): Row[] {
  return PHRASES.flatMap(({ key, label }) => {
    const text = content.phrases[key]
    return text ? [{ key, label, text }] : []
  })
}

// Darkens a #rrggbb color. amount: 0 (unchanged) to 1 (black).
export function darken(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16)
  const channels = [n >> 16, (n >> 8) & 255, n & 255].map((c) => Math.round(c * (1 - amount)))
  return `rgb(${channels.join(",")})`
}

export function resolvePalette(themeId: ThemeId, color: string): Palette {
  const theme: Theme | undefined = THEMES.find((t) => t.id === themeId)
  return (
    theme?.palette ?? {
      bg: [darken(color, 0.15), darken(color, 0.62)],
      ink: "#ffffff",
      mute: "rgba(255,255,255,.66)",
      acc: "#ffe08a",
      line: "rgba(255,255,255,.16)",
    }
  )
}

export function layoutRows(input: {
  width: number
  // Vertical space for all rows.
  height: number
  count: number
  showJapanese: boolean
}) {
  const { width, height, count, showJapanese } = input
  const pad = width * 0.075
  const rowHeight = height / Math.max(count, 1)
  const labelWidth = showJapanese ? (width - 2 * pad) * 0.3 : 0
  const textX = pad + labelWidth + (showJapanese ? width * 0.035 : 0)
  return {
    pad,
    rowHeight,
    // Font sizes are relative to this; capped so that few rows do not get huge text.
    unit: Math.min(rowHeight, width * 0.21),
    labelWidth,
    textX,
    textWidth: width - pad - textX,
  }
}

// Sets the font, shrinking it so that the text fits in maxWidth. Returns the final size.
function fitFont(
  ctx: CanvasRenderingContext2D,
  text: string,
  size: number,
  weight: number,
  maxWidth: number,
): number {
  ctx.font = `${weight} ${size}px ${FONT_FAMILY}`
  const measured = ctx.measureText(text).width
  if (measured <= maxWidth) return size
  const fitted = size * (maxWidth / measured)
  ctx.font = `${weight} ${fitted}px ${FONT_FAMILY}`
  return fitted
}

export function drawWallpaper(canvas: HTMLCanvasElement, input: WallpaperInput) {
  const { meta, content, settings, size } = input
  const { width: W, height: H } = size
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext("2d")
  if (!ctx) return

  const palette = resolvePalette(settings.themeId, meta.color)
  const rows = availableRows(content).filter((r) => settings.phrases.includes(r.key))
  const top = (H * settings.topPercent) / 100
  const bottom = H * (1 - settings.bottomPercent / 100)

  const gradient = ctx.createLinearGradient(0, 0, W * 0.3, H)
  gradient.addColorStop(0, palette.bg[0])
  gradient.addColorStop(1, palette.bg[1])
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, W, H)

  // Header
  const pad = W * 0.075
  const headerSize = W * 0.042
  const title = `${meta.flag}  ${meta.name}`
  ctx.textBaseline = "middle"
  ctx.textAlign = "left"
  ctx.fillStyle = palette.ink
  fitFont(ctx, title, headerSize, 700, (W - 2 * pad) * 0.62)
  ctx.fillText(title, pad, top + headerSize * 0.6)
  ctx.textAlign = "right"
  ctx.fillStyle = palette.mute
  fitFont(ctx, meta.native, headerSize * 0.8, 500, (W - 2 * pad) * 0.36)
  ctx.fillText(meta.native, W - pad, top + headerSize * 0.6)
  ctx.fillStyle = palette.acc
  ctx.fillRect(pad, top + headerSize * 1.45, W * 0.12, Math.max(3, W * 0.004))

  ctx.textAlign = "left"
  let rowsTop = top + headerSize * 2.3
  if (content.note) {
    ctx.fillStyle = palette.mute
    const noteSize = fitFont(ctx, content.note, headerSize * 0.58, 400, W - 2 * pad)
    ctx.fillText(content.note, pad, rowsTop + noteSize * 0.4)
    rowsTop += noteSize * 1.6
  }

  // Rows
  const { rowHeight, unit, labelWidth, textX, textWidth } = layoutRows({
    width: W,
    height: bottom - rowsTop,
    count: rows.length,
    showJapanese: settings.showJapanese,
  })
  rows.forEach(({ label, text }, i) => {
    const centerY = rowsTop + rowHeight * (i + 0.5)
    if (i > 0) {
      ctx.fillStyle = palette.line
      ctx.fillRect(pad, rowsTop + rowHeight * i, W - 2 * pad, Math.max(1, W * 0.0015))
    }
    if (settings.showJapanese) {
      ctx.fillStyle = palette.mute
      fitFont(ctx, label, unit * 0.23, 500, labelWidth)
      ctx.fillText(label, pad, centerY)
    }
    ctx.fillStyle = palette.ink
    if (!settings.showKana) {
      fitFont(ctx, text.local, unit * 0.46, 700, textWidth)
      ctx.fillText(text.local, textX, centerY)
      return
    }
    const localSize = fitFont(ctx, text.local, unit * 0.4, 700, textWidth)
    const localY = centerY - (localSize + unit * 0.235 * 1.15) / 2 + localSize / 2
    ctx.fillText(text.local, textX, localY)
    ctx.fillStyle = palette.acc
    const kanaSize = fitFont(ctx, text.kana, unit * 0.235, 500, textWidth)
    ctx.fillText(text.kana, textX, localY + localSize / 2 + kanaSize * 0.7)
  })
}
