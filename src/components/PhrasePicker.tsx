import { Chip } from "#/components/Chip"
import { Button } from "#/components/ui/button"
import { Card } from "#/components/ui/card"
import type { LanguagePhrases } from "#/data/languages.ts"
import { PHRASE_CATEGORIES, PHRASES, type PhraseKey } from "#/data/phrases.ts"
import { availableRows } from "#/lib/draw"
import { DEFAULT_PHRASES } from "#/lib/storage"

export function PhrasePicker(props: {
  content: LanguagePhrases
  selected: PhraseKey[]
  onChange: (phrases: PhraseKey[]) => void
}) {
  const { content, selected, onChange } = props
  const available = availableRows(content).map((row) => row.key)
  const groups = PHRASE_CATEGORIES.map((category) => ({
    ...category,
    phrases: PHRASES.filter((p) => p.category === category.id && available.includes(p.key)),
  })).filter((group) => group.phrases.length > 0)

  return (
    <Card className="gap-3 p-4">
      <h2 className="text-[15px] font-bold">
        載せるフレーズ
        <span className="text-muted-foreground font-normal">
          （{available.filter((key) => selected.includes(key)).length}件）
        </span>
      </h2>
      {groups.map((group) => (
        <div key={group.id} role="group" aria-labelledby={`category-${group.id}`}>
          <h3 id={`category-${group.id}`} className="text-muted-foreground mb-1.5 text-[13px]">
            {group.name}
          </h3>
          <div className="flex flex-wrap gap-2">
            {group.phrases.map(({ key, label }) => (
              <Chip
                key={key}
                pressed={selected.includes(key)}
                onPressedChange={(on) =>
                  onChange(on ? [...selected, key] : selected.filter((k) => k !== key))
                }
              >
                {label}
              </Chip>
            ))}
          </div>
        </div>
      ))}
      <div className="flex gap-2">
        <Button variant="outline" onClick={() => onChange(available)}>
          すべて
        </Button>
        <Button variant="outline" onClick={() => onChange(DEFAULT_PHRASES)}>
          基本だけ
        </Button>
      </div>
      <p className="text-muted-foreground text-[13px]">
        カタカナ読みは目安です。声調や細かい発音は現地で真似してみてください。
      </p>
    </Card>
  )
}
