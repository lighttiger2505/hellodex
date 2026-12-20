import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/")({ component: Home })

function Home() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-4xl font-bold">Hellodex</h1>
      <p className="text-muted-foreground mt-2">
        旅のあいさつ図鑑。行き先を選ぶと、現地の挨拶をロック画面用の画像にします。
      </p>
    </main>
  )
}
