import { describe, expect, it } from "vitest"
import { LANGUAGES, loadPhrases } from "#/data/languages.ts"
import { languagePage } from "./seo"

describe("languagePage", () => {
  it("describes the page with phrases of the language", async () => {
    const fr = LANGUAGES.find((l) => l.id === "fr")!
    expect(languagePage(fr, await loadPhrases("fr"))).toEqual({
      title: "フランスのあいさつ待ち受け｜Hellodex",
      description:
        "フランスで使う「ボンジュール」（こんにちは）「メルシー」（ありがとう）などのひとことを、カタカナの読み方つきでスマホのロック画面用の画像にします。",
      path: "/fr",
    })
  })

  it("leaves out phrases that are not translated or not used", () => {
    const { description } = languagePage(LANGUAGES[0], {
      phrases: { hello: null, thanks: { local: "x", kana: "サンキュー" } },
    })
    expect(description).toContain("使う「サンキュー」（ありがとう）など")
  })
})
