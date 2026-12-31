import { useEffect, useState } from "react"
import { Link, createFileRoute } from "@tanstack/react-router"
import { CheckIcon } from "lucide-react"
import { LANGUAGES } from "#/data/languages.ts"
import { REGIONS } from "#/data/regions.ts"
import { pageMeta, SITE_DESCRIPTION, SITE_TITLE } from "#/lib/seo"
import { loadState, type StoredState } from "#/lib/storage"

export const Route = createFileRoute("/")({
  head: () => ({
    meta: pageMeta({ title: SITE_TITLE, description: SITE_DESCRIPTION, path: "/" }),
  }),
  component: Home,
})

function Home() {
  const [entries, setEntries] = useState<StoredState["entries"]>({})
  useEffect(() => setEntries(loadState().entries), [])

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-4xl font-bold">Hellodex</h1>
      <p className="text-muted-foreground mt-2">
        旅のあいさつ図鑑。行き先を選ぶと、現地の挨拶をロック画面用の画像にします。
      </p>
      {REGIONS.map((region) => (
        <section key={region.id} aria-labelledby={region.id} className="mt-8">
          <h2 id={region.id} className="mb-3 font-bold">
            {region.name}
          </h2>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {LANGUAGES.filter((l) => l.region === region.id).map((l) => (
              <li key={l.id}>
                <Link
                  to="/$lang"
                  params={{ lang: l.id }}
                  className="bg-card hover:border-foreground flex min-h-14 items-center gap-2 rounded-xl border px-3 py-2"
                >
                  <span aria-hidden="true" className="text-2xl">
                    {l.flag}
                  </span>
                  <span className="min-w-0 flex-1">{l.name}</span>
                  {entries[l.id] && (
                    <CheckIcon role="img" aria-label="設定済み" className="text-primary size-5" />
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  )
}
