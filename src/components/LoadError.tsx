import { Button } from "#/components/ui/button"

// Mostly shown when offline, or when a tab from before a deploy asks for a file that is gone.
// A full reload fixes both. It is not automatic because it would lose the page while offline.
export function LoadError() {
  return (
    <main role="alert" className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-bold">ページを読み込めませんでした</h1>
      <p className="text-muted-foreground mt-2">
        通信できる場所で、もう一度読み込んでください。設定は消えません。
      </p>
      <Button className="mt-4 h-11 rounded-full px-5" onClick={() => window.location.reload()}>
        再読み込み
      </Button>
    </main>
  )
}
