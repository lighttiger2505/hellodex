import { useEffect, useState } from "react"
import { Link, createFileRoute, notFound } from "@tanstack/react-router"
import { AppearanceSettings } from "#/components/AppearanceSettings"
import { PhrasePicker } from "#/components/PhrasePicker"
import { WallpaperPreview } from "#/components/WallpaperPreview"
import { DEVICES } from "#/data/devices.ts"
import { LANGUAGES, loadPhrases } from "#/data/languages.ts"
import { languagePage, pageMeta } from "#/lib/seo"
import {
  DEFAULT_COMMON,
  DEFAULT_SETTINGS,
  loadState,
  saveCommon,
  saveEntry,
  type CommonSettings,
  type WallpaperSettings,
} from "#/lib/storage"

export const Route = createFileRoute("/$lang")({
  loader: async ({ params }) => {
    const meta = LANGUAGES.find((l) => l.id === params.lang)
    if (!meta) throw notFound()
    return { meta, content: await loadPhrases(meta.id) }
  },
  // No loaderData: the page was not found.
  head: ({ loaderData }) =>
    loaderData ? { meta: pageMeta(languagePage(loaderData.meta, loaderData.content)) } : {},
  component: LanguagePage,
})

function LanguagePage() {
  const { meta } = Route.useLoaderData()
  return <WallpaperEditor key={meta.id} />
}

function WallpaperEditor() {
  const { meta, content } = Route.useLoaderData()
  const [settings, setSettings] = useState<WallpaperSettings>(DEFAULT_SETTINGS)
  const [common, setCommon] = useState<CommonSettings>(DEFAULT_COMMON)

  // The server cannot read localStorage, so the first render uses the defaults.
  useEffect(() => {
    const state = loadState()
    setCommon(state.common)
    setSettings(state.entries[meta.id] ?? DEFAULT_SETTINGS)
  }, [meta.id])

  const updateSettings = (patch: Partial<WallpaperSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }))
    saveEntry(meta.id, patch)
  }
  const updateCommon = (patch: Partial<CommonSettings>) => {
    setCommon((prev) => ({ ...prev, ...patch }))
    saveCommon(patch)
  }

  return (
    <main className="mx-auto max-w-[1240px] px-4 pt-5 pb-10">
      <header className="mb-5">
        <Link to="/" className="text-muted-foreground inline-flex min-h-11 items-center text-sm">
          ← 行き先を選びなおす
        </Link>
        <h1 className="text-3xl font-bold">
          {meta.flag} {meta.name}
        </h1>
      </header>
      <div className="grid items-start gap-5 min-[860px]:grid-cols-[380px_minmax(0,1fr)]">
        <div className="min-[860px]:sticky min-[860px]:top-4 min-[860px]:order-2">
          <WallpaperPreview
            meta={meta}
            content={content}
            settings={settings}
            size={DEVICES.find((d) => d.id === common.deviceId) ?? DEVICES[0]}
            showGuide={common.showGuide}
            onShowGuideChange={(showGuide) => updateCommon({ showGuide })}
          />
        </div>
        <section aria-label="設定" className="grid gap-4">
          <PhrasePicker
            content={content}
            selected={settings.phrases}
            onChange={(phrases) => updateSettings({ phrases })}
          />
          <AppearanceSettings
            settings={settings}
            onChange={updateSettings}
            deviceId={common.deviceId}
            onDeviceChange={(deviceId) => updateCommon({ deviceId })}
          />
        </section>
      </div>
    </main>
  )
}
