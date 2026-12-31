import { createIsomorphicFn } from "@tanstack/react-start"
import { getRequestUrl } from "@tanstack/react-start/server"
import type { LanguageMeta, LanguagePhrases } from "#/data/languages.ts"
import { PHRASES } from "#/data/phrases.ts"

export const SITE_TITLE = "Hellodex｜旅のあいさつ待ち受け"
export const SITE_DESCRIPTION =
  "旅先で使うあいさつやひとことを、カタカナの読み方つきでスマホのロック画面用の画像にします。行き先を選ぶだけで作れます。"

// og:url and og:image must be absolute. Taken from the request, so that every domain works.
const getOrigin = createIsomorphicFn()
  .server(() => getRequestUrl().origin)
  .client(() => window.location.origin)

export function pageMeta(page: { title: string; description: string; path: string }) {
  const origin = getOrigin()
  return [
    { title: page.title },
    { name: "description", content: page.description },
    { property: "og:title", content: page.title },
    { property: "og:description", content: page.description },
    { property: "og:url", content: origin + page.path },
    { property: "og:image", content: `${origin}/og.png` },
  ]
}

export function languagePage(meta: LanguageMeta, content: LanguagePhrases) {
  const examples = PHRASES.filter((p) => p.key === "hello" || p.key === "thanks").flatMap((p) => {
    const text = content.phrases[p.key]
    return text ? `「${text.kana}」（${p.label}）` : []
  })
  return {
    title: `${meta.name}のあいさつ待ち受け｜Hellodex`,
    description: `${meta.name}で使う${examples.join("")}などのひとことを、カタカナの読み方つきでスマホのロック画面用の画像にします。`,
    path: `/${meta.id}`,
  }
}
