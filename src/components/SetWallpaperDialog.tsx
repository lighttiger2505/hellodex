import { Button } from "#/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "#/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs"
import type { Platform } from "#/lib/platform"

// iPhone: https://support.apple.com/ja-jp/102638
// Android (Pixel): https://www.android.com/intl/ja_jp/articles/74/
const GUIDES = [
  {
    id: "ios",
    name: "iPhone",
    steps: [
      "「設定」アプリを開き、「壁紙」をタップ",
      "「新しい壁紙を追加」をタップ",
      "上に並ぶボタンから「写真」を選び、保存した画像を選ぶ",
      "文字が時計に重ならないように位置を合わせ、「追加」をタップ",
      "「壁紙を両方に設定」をタップ",
    ],
    note: "「写真」に画像がないときは、プレビュー画像を長押しして写真に保存してください。",
  },
  {
    id: "android",
    name: "Android",
    steps: [
      "ホーム画面の空いているところを長押しする",
      "「壁紙とスタイル」（または「壁紙」）をタップ",
      "「その他の壁紙」から「マイフォト」を開き、保存した画像を選ぶ",
      "位置を合わせて、「壁紙に設定」をタップ",
      "「ロック画面」を選んで設定する",
    ],
    note: "Google Pixel の例です。機種によって名前や順番が違います。",
  },
]

export function SetWallpaperDialog(props: {
  open: boolean
  onOpenChange: (open: boolean) => void
  // The dialog has no trigger element, so the caller puts the focus back.
  onCloseAutoFocus: () => void
  // Where the image was saved.
  platform: Platform
}) {
  const { open, onOpenChange, onCloseAutoFocus, platform } = props
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        onCloseAutoFocus={onCloseAutoFocus}
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto"
      >
        <DialogHeader className="text-left">
          <DialogTitle>ロック画面に設定する</DialogTitle>
          <DialogDescription>
            {platform === "desktop"
              ? "保存した画像をスマートフォンに送ってから、次の手順で設定します。"
              : "保存した画像を、次の手順で設定します。"}
          </DialogDescription>
        </DialogHeader>
        <Tabs defaultValue={platform === "android" ? "android" : "ios"}>
          <TabsList className="w-full group-data-[orientation=horizontal]/tabs:h-11">
            {GUIDES.map((guide) => (
              <TabsTrigger key={guide.id} value={guide.id}>
                {guide.name}
              </TabsTrigger>
            ))}
          </TabsList>
          {GUIDES.map((guide) => (
            <TabsContent key={guide.id} value={guide.id} className="pt-2">
              <ol className="list-decimal space-y-2 pl-6 text-sm">
                {guide.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              <p className="text-muted-foreground mt-3 text-[13px]">{guide.note}</p>
            </TabsContent>
          ))}
        </Tabs>
        <DialogClose asChild>
          <Button variant="outline" className="h-11">
            閉じる
          </Button>
        </DialogClose>
      </DialogContent>
    </Dialog>
  )
}
