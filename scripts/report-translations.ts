// Lists phrases that are not translated yet (no key), per language.
// Run with `pnpm data:report`.
import { LANGUAGES, loadPhrases } from "../src/data/languages.ts"
import { PHRASES } from "../src/data/phrases.ts"

let total = 0
for (const lang of LANGUAGES) {
  const { phrases } = await loadPhrases(lang.id)
  const missing = PHRASES.filter((p) => !(p.key in phrases)).map((p) => p.key)
  total += missing.length
  if (missing.length > 0) console.log(`${lang.id} (${lang.name}): ${missing.join(", ")}`)
}
console.log(`${total} untranslated phrase(s) in ${LANGUAGES.length} languages.`)
