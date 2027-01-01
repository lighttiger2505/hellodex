# Hellodex Phase 1 実装計画

`docs/HANDOFF.md` の Phase 1（公開できる最小版）を実装するための計画書。
試作は `prototype/index.html`（参照用。ビルド対象外）。

---

## 1. 範囲

### やること（Phase 1）
1. リポジトリ化：TanStack Start + Cloudflare Workers の構成を作り、データを TS に分離する
2. artifact 固有コードを除去し、保存フローを Web Share API ベースにする
3. 保存後に壁紙設定手順のダイアログを出す（iPhone / Android）
4. 既定 ON のフレーズを 8 個にする
5. 国ごとのページを作り、ページごとにタイトル・OGP を設定する
6. Cloudflare Workers にデプロイし、CI と開発の仕組みを整える

### やらないこと（Phase 1）
- DB・認証・サーバ API（oRPC / Drizzle / TanStack Query・Form / MCP）
- パスポート／スタンプ帳風のビジュアル刷新（Phase 3 でまとめて行う）
- 見せるカード・音声・QR（Phase 2）
- UI の多言語化（UI は日本語のみ。i18next は入れない）
- PWA 化（Service Worker）
- 国旗の SVG 化（Phase 1 は絵文字のまま）

---

## 2. 決定事項

| 項目 | 決定 |
|---|---|
| スタック | neruto のフロント側を踏襲：pnpm 10 / Node 24（mise）/ Vite 8 / TanStack Start（React 19）/ Tailwind v4 / shadcn / oxlint・oxfmt / Vitest |
| バージョン | TanStack 系は `latest` ではなく固定バージョンにする |
| サーバ | Phase 1 は TanStack Start を Workers 上で SSR するだけ。DB と認証は Phase 3 で追加する |
| ホスティング | Cloudflare Workers（`wrangler.jsonc` + `.github/workflows/deploy.yml`。DB migrate のステップはなし） |
| データ定義 | 言語・フレーズ・機種・テーマは `src/data/*.ts` に型付きで定義する |
| データの規模 | 言語 30〜50・フレーズ 30〜50 まで増える想定。言語は 1 言語 1 ファイルにし、開いたページの言語だけ読み込む |
| 未翻訳 | フレーズを追加したとき、全言語の翻訳がそろっていなくてよい。未翻訳は画面に出さない。「載せない（`null`）」と「未翻訳（キーなし）」を区別する |
| 翻訳のチェック | ネイティブチェックは基本的に AI で行う。データにチェック状態は持たせない |
| 設定の保存 | localStorage に「国ごとの設定」と「共通の設定」を分けて保存する。後で DB に移しやすい形にする |
| ログイン | ログインなしで全機能を使える。将来、ログインすると端末の間で同期・保存できる |
| URL | `/` は行き先の選択画面、`/$lang`（例 `/th`）は国ごとの壁紙作成画面 |
| 見た目 | 試作の画面構成を Tailwind + shadcn で置き換え、細部だけ整える |
| 既定フレーズ | 試作の「基本だけ」と同じ 8 個：hello / thanks / excuse / yes / no / howmuch / toilet / check |
| 保存フロー | iPhone・iPad は `navigator.canShare({files})` が真なら share、偽なら `<a download>`、アプリ内ブラウザで共有できなければ長押し案内。Android・PC は共有シートから端末に保存できないため、最初から `<a download>`。share のキャンセル（AbortError）は何もしない |
| 設定手順の案内 | 保存後に `<dialog>`（shadcn Dialog）を開く。UA から iPhone / Android を推定して初期タブにし、両方を切り替えられる |
| 開発の仕組み | CI（lint・format・build・test）、`.githooks/pre-push`、Claude の PostToolUse フック、英語の CLAUDE.md |
| ドキュメント | 計画書と HANDOFF は日本語。README・CLAUDE.md・コードのコメントは英語 |

---

## 3. 技術構成

neruto（`~/src/github.com/lighttiger2505/neruto`）から流用するものと、外すもの。

| 区分 | 流用する | 外す |
|---|---|---|
| ランタイム | `mise.toml`（node 24 / pnpm 10）、`"type": "module"`、`imports: {"#/*": "./src/*"}` | — |
| ビルド | Vite 8、`@tanstack/react-start`、`@vitejs/plugin-react`、`@cloudflare/vite-plugin`、`@tailwindcss/vite` | `@tanstack/devtools-vite`（必要なら後で） |
| UI | React 19、Tailwind v4、shadcn（new-york / zinc / lucide）、`radix-ui`、`cva`、`clsx`、`tailwind-merge` | `@tailwindcss/typography`、date-fns、react-day-picker、i18next |
| サーバ | — | oRPC、Drizzle、libSQL、MCP SDK、TanStack Query・Form、zod（必要になったら追加） |
| 品質 | oxlint（`.oxlintrc.json`）、oxfmt（`.oxfmtrc.json`、`semi: false`）、Vitest + jsdom + Testing Library | — |
| 型 | `tsconfig.json`（strict、`noUnusedLocals` など neruto と同じ） | — |
| デプロイ | `wrangler.jsonc`、`cf-deploy` スクリプト、`deploy.yml` | `db:migrate` ステップ、`DATABASE_*` secret、`DEPLOY_TARGET` の切替（Node 専用の依存がないので、開発・CI・本番とも workerd で動かす） |

neruto と違い、CI で `pnpm test` も実行する（データ検査テストを CI で止めるため）。

### スクリプト（予定）
```
pnpm dev          # vite dev
pnpm build        # vite build（型チェックも兼ねる）
pnpm test         # vitest run
pnpm data:report  # 言語ごとの未翻訳フレーズを一覧にする
pnpm lint         # oxlint --threads=4 src/
pnpm format       # oxfmt src
pnpm format:check
pnpm preview      # 本番ビルドを workerd（Workers と同じ実行環境）で動かす
pnpm cf-deploy    # vite build && wrangler deploy
```

---

## 4. ディレクトリ構成（予定）

```
.
├── docs/
│   ├── HANDOFF.md
│   └── plan.md
├── prototype/index.html          # 参照用の試作（ビルド対象外）
├── public/
│   ├── og.png                    # 共通 OGP 画像
│   └── favicon / apple-touch-icon
├── src/
│   ├── routes/
│   │   ├── __root.tsx            # 共通 head、フォント、レイアウト
│   │   ├── index.tsx             # 行き先の選択
│   │   └── $lang.tsx             # 国ごとの壁紙作成（head を国ごとに出す）
│   ├── data/
│   │   ├── phrases.ts            # P（カテゴリ付き）
│   │   ├── languages.ts          # 全言語のメタ情報（一覧・地域・読み込み関数）
│   │   ├── languages/
│   │   │   ├── th.ts             # 1 言語 1 ファイル：フレーズの訳
│   │   │   └── ...
│   │   ├── regions.ts            # 地域（東アジア、東南アジア、ヨーロッパ…）
│   │   ├── devices.ts            # DEV
│   │   ├── themes.ts             # TH
│   │   └── data.test.ts          # データ検査
│   ├── lib/
│   │   ├── draw.ts               # canvas 描画（試作の draw / fit / shade）
│   │   ├── draw.test.ts
│   │   ├── save.ts               # Web Share → download → 長押し案内
│   │   ├── storage.ts            # localStorage の読み書き
│   │   ├── storage.test.ts
│   │   └── platform.ts           # iPhone / Android の推定
│   ├── components/
│   │   ├── ui/                   # shadcn
│   │   ├── WallpaperPreview.tsx  # プレビュー + ガイド線
│   │   ├── PhrasePicker.tsx
│   │   ├── AppearanceSettings.tsx
│   │   └── SetWallpaperDialog.tsx
│   ├── router.tsx
│   └── styles.css
├── .githooks/pre-push
├── scripts/check.sh
├── scripts/report-translations.ts # 言語ごとの未翻訳フレーズを一覧にする
├── .github/workflows/{ci,deploy}.yml
├── .claude/settings.json         # PostToolUse: oxlint --fix / oxfmt
├── CLAUDE.md
├── README.md
├── mise.toml
├── wrangler.jsonc
└── vite.config.ts
```

---

## 5. データモデル

試作の配列（タプル）を、名前付きのフィールドに直す。中身（翻訳・カタカナ）は試作からそのまま移す。

```ts
// src/data/phrases.ts
// The array order is the display order (in the picker and on the wallpaper).
export const PHRASES = [
  { key: "hello", label: "こんにちは", category: "greeting", isDefault: true },
  // ...
] as const satisfies readonly Phrase[]
export type PhraseKey = (typeof PHRASES)[number]["key"]
export type PhraseCategory = "greeting" | "shopping" | "dining" | "trouble" // 例。増やしてよい
export type Phrase = { key: string; label: string; category: PhraseCategory; isDefault: boolean }

// src/data/languages.ts — 一覧に必要な情報だけ。訳は持たない
export type LanguageMeta = {
  id: LangId
  name: string      // 日本語の国名
  flag: string      // 絵文字
  native: string    // 現地語での言語名
  color: string     // 「国の色」テーマの元の色
  region: RegionId  // 行き先一覧の地域分け
}
// 訳は loadPhrases(id) で ./<id>.ts を動的 import して読む

// src/data/languages/th.ts — 1 言語 1 ファイル
export type PhraseText = { local: string; kana: string }
export type LanguagePhrases = {
  note?: string     // タイ語の ครับ/ค่ะ の注記など
  // key あり・値が PhraseText = 載せる
  // key あり・値が null       = その言語では載せない（例：タイ語の「ごめんなさい」）
  // key なし                  = まだ訳していない（画面に出さない）
  phrases: Partial<Record<PhraseKey, PhraseText | null>>
}

// src/data/devices.ts
export type Device = { id: string; name: string; width: number; height: number }

// src/data/themes.ts
export type Theme = { id: ThemeId; name: string; palette?: Palette }  // palette なし（"country"）は Language.color から生成
```

- 一覧（`/`）はメタ情報だけで描画し、訳は `/$lang` のルートの loader で `loadPhrases(id)` して読み込む。言語が増えてもバンドルが大きくならない
- `phrases` は `Partial` にして未翻訳を許す。`PhraseKey` 以外のキー（打ち間違い）は型でエラーになる
- 機種は配列の添字ではなく `id`（例 `iphone-16`）で参照する。機種の追加・並べ替えで保存済みの設定が壊れないようにする

### データ検査テスト（`src/data/data.test.ts`）
- 全言語のファイルが読み込め、メタ情報の `id` とファイル名が一致する
- 既定 ON のフレーズは全言語で訳がある（`null` も可。キーなしは不可）。既定の壁紙が欠けないようにする
- `null` でない値は `local` と `kana` が空文字でない
- 既定 ON のフレーズがちょうど 8 個
- `LangId` / `PhraseKey` / `RegionId` / `Device.id` / `ThemeId` に重複がない
- `color` が `#rrggbb` 形式

未翻訳はテストを落とさない。`pnpm data:report`（`scripts/report-translations.ts`）で、言語ごとの未翻訳フレーズを一覧にする。

### 言語・フレーズの追加手順
- **言語を追加する**：`languages/<id>.ts` を作り、`languages.ts` にメタ情報を 1 件足す
- **フレーズを追加する**：`phrases.ts` に 1 件足す。訳は言語ごとに少しずつ足してよい（`data:report` で残りを確認）
- **翻訳のチェック**：基本的に AI で行う。追加・変更した訳は、別の AI セッションに逆翻訳とカタカナ読みの確認をさせてから PR に入れる。手順は CLAUDE.md に書く

### localStorage（`src/lib/storage.ts`）
キーは `hellodex:v1`。試作の `gw1` は引き継がない（公開前なので利用者がいない）。

```ts
type StoredState = {
  version: 1
  common: { deviceId: string; showGuide: boolean }
  entries: Partial<Record<LangId, WallpaperSettings>>   // 国ごとの設定 = 将来の図鑑の 1 項目
}
type WallpaperSettings = {
  phrases: PhraseKey[]
  themeId: ThemeId
  topPercent: number   // 10–45
  bottomPercent: number // 4–30
  showKana: boolean
  showJapanese: boolean
  updatedAt: string    // ISO 8601。将来の同期で新しい方を選ぶため
}
```

- 国のページを初めて開いたときは既定値で表示し、設定を変えたときに `entries[lang]` を作る
- 読み込んだ値が壊れている・未知の ID を含むときは、その項目だけ既定値に戻す。削除されたフレーズのキーは読み込み時に捨てる
- 後から追加したフレーズは、保存済みの国では自動で ON にしない（ユーザーが作った壁紙を勝手に変えない）
- SSR では localStorage を読めないため、初回は既定値で描画し、`useEffect` で読み込んでから差し替える

---

## 6. 画面とルーティング

### `/`（行き先の選択）
- 国の一覧（国旗 + 国名）を地域ごとに見出しを付けて並べる（30〜50 か国でも探せるように）。設定を保存したことのある国には印を付ける（図鑑の予告）
- タイトル：「Hellodex｜旅のあいさつ待ち受け」

### `/$lang`（例 `/th`）
- 試作の画面構成をそのまま移す：プレビュー（ガイド線付き）、保存ボタン、ガイド線の切替、フレーズの選択、見た目（テーマ・機種・余白・カタカナ／日本語訳の表示）
- 行き先の切替は、試作のチップ一覧をやめて `/` に戻るリンクにする（言語が増えるとチップが画面を埋めるため）
- フレーズの選択はカテゴリごとに見出しを付けて並べる。その言語で訳がある（キーあり・`null` でない）フレーズだけを出す
- 未知の `lang` は 404（`notFound()`）
- `head()` で国ごとに出す：
  - title：「タイのあいさつ待ち受け｜Hellodex」（ID と画面の表示に合わせて国名にする）
  - description：その国の代表フレーズを含めた文
  - `og:title` / `og:description` / `og:url` / `og:image`（Phase 1 は共通の `og.png`）。絶対 URL はリクエストのドメインから作る（ドメインが未定のため）

### 描画
- 試作の `draw()` / `fit()` / `shade()` を `src/lib/draw.ts` に移す。canvas と設定を受け取り、DOM には触らない純粋な関数にする
- 描画は `requestAnimationFrame` でまとめ、`document.fonts.ready` を待ってから行う（試作と同じ）
- テストは jsdom では canvas が使えないため、レイアウトの計算（行の高さ、ラベル幅など）を関数に切り出してテストする

### 保存（`src/lib/save.ts`）
1. canvas から PNG の `Blob` を作り、`File`（`hellodex-<lang>-<W>x<H>.png`）にする
2. iPhone・iPad で `navigator.canShare?.({ files: [file] })` が真なら `navigator.share({ files: [file] })`
   - `AbortError`（ユーザーがキャンセル）は何もしない
3. それ以外（Android・PC を含む）は `<a download>` で保存する
4. アプリ内ブラウザ（LINE・Instagram など）はダウンロードを無視することがあるので、共有シートが使えなければダウンロードせず、ヒントを「長押しで保存するか、Safari や Chrome で開き直す」に変える
5. 1〜3 が成功したら `SetWallpaperDialog` を開く

### 壁紙設定手順のダイアログ
- iPhone：設定 → 壁紙 → 新しい壁紙を追加 → 写真 → 追加（[Apple の公式手順](https://support.apple.com/ja-jp/102638)。実機でも確認する）
- Android：ホーム画面を長押し → 壁紙とスタイル → その他の壁紙 → マイフォト（[Android 公式の Pixel の例](https://www.android.com/intl/ja_jp/articles/74/)。機種差があることを添える）
- UA から初期タブを選ぶ。PC の場合は iPhone を初期タブにする

---

## 7. 作業手順

各ステップは 1 PR を目安にする。完了条件を満たしたら次へ進む。

### Step 1：プロジェクトの土台
- neruto を参考に、TanStack Start + Tailwind v4 + shadcn の雛形を作る（不要な add-on は入れない）
- `mise.toml`、`tsconfig.json`、`.oxlintrc.json`、`.oxfmtrc.json`、`.gitignore`
- `scripts/check.sh`、`.githooks/pre-push`、`prepare` スクリプト
- `.claude/settings.json`（PostToolUse フック）、`CLAUDE.md`（英語）
- **完了条件**：`pnpm dev` で空ページが開き、`scripts/check.sh` が通る

### Step 2：データの移植
- `src/data/` に試作のデータを移し、型を付ける（言語は 1 言語 1 ファイル、フレーズにカテゴリ、言語に地域）
- `data.test.ts` と `scripts/report-translations.ts` を書く
- 既定 ON を 8 個にする
- **完了条件**：`pnpm test` が通り、試作と件数（13 言語・15 フレーズ・8 機種・4 テーマ）が一致する。`pnpm data:report` で未翻訳が 0 件と出る

### Step 3：描画と画面
- `draw.ts` を移植し、`/$lang` にプレビューと設定 UI を作る
- `storage.ts` とそのテストを書く
- `/` の行き先の選択を作る
- **完了条件**：全言語で試作と同じ画像が出る（試作と並べて目で比較）。リロードしても国ごとの設定が残る

### Step 4：保存フローと案内
- `save.ts`、`platform.ts`、`SetWallpaperDialog`
- **完了条件**：iPhone Safari で share シートから「画像を保存」できる。Android Chrome で保存できる。PC Chrome でダウンロードされる。キャンセルしてもエラーが出ない

### Step 5：SEO・OGP
- `__root.tsx` の共通 head、`/$lang` の `head()`、`public/og.png`、favicon
- **完了条件**：`curl` で `/th` の HTML に国ごとの title と OGP が入っている

### Step 6：デプロイと CI
- `wrangler.jsonc`、`cf-deploy`、`.github/workflows/ci.yml`、`deploy.yml`
- GitHub の secret に `CLOUDFLARE_API_TOKEN` / `CLOUDFLARE_ACCOUNT_ID` を登録する（ユーザー作業）
- README（英語）を書く
- **完了条件**：main への push で本番に反映され、実機（iPhone / Android）で Step 3〜5 の確認が通る

---

## 8. Phase 2・3 を見越した注意点

- **URL は公開した時点で固定になる。** Phase 2 の QR は `/$lang` を指すので、言語 ID は Phase 1 で確定させる（§9）
- **見せるカード・音声（Phase 2）**：`/$lang` の配下にルートを足すか、同じページにモードを足す。フレーズは `PhraseKey` で参照できるようにしておく
- **図鑑化（Phase 3）**：`StoredState.entries` がそのまま「集めた国」になる。DB を入れるときは `entries` をユーザー単位のテーブルに移し、ログインした時点でローカルの内容を取り込む。同じ国が両方にあるときは `updatedAt` の新しい方を使う
- **DB と認証**：Phase 3 で決める。候補は Cloudflare D1（Workers と一体で運用が楽）と Turso（neruto と同じ）。認証は Better Auth などを候補にする
- **壁紙の描画**は純粋な関数にしておくので、国ごとの OGP 画像やSNS 投稿用の画像をスクリプトで作るときにも使える

---

## 9. 未決事項・確認事項

| # | 内容 | いつまでに |
|---|---|---|
| 1 | ~~言語 ID~~ → ISO 3166-1 の国コードにそろえた（en→us、ko→kr。ほかは試作のまま） | 決定（Step 2） |
| 2 | ~~翻訳とカタカナの AI チェック（HANDOFF §4-1, 2）~~ → 既存の 13 言語を §5 の手順で見直した。ネイティブの確認はしていない | 決定（公開後） |
| 8 | ~~カテゴリと地域~~ → カテゴリは あいさつ／買い物／食事／困ったとき、地域は 東アジア／東南アジア／ヨーロッパ／北米 | 決定（Step 2） |
| 3 | タイ文字・ジョージア文字のフォントを実機で確認。足りなければ Web フォントを読み込んでから描画する | Step 3 |
| 4 | iPhone / Android の壁紙設定手順の文言を最新 OS で確認 | Step 4 |
| 5 | ドメインと商標（HANDOFF §4-4）。まず `workers.dev` で公開する | 独自ドメインに移す前 |
| 6 | 国ごとの OGP 画像を作るか（Phase 1 は共通画像） | 公開後に判断 |
| 7 | 地域差（スペイン語、ポルトガル語、中国語）の扱い（HANDOFF §4-3） | Phase 1 の範囲外 |
