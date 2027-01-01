# Hellodex

Hellodex (旅のあいさつ図鑑, "a field guide to travel greetings") turns the phrases you need
on a trip into a wallpaper for your phone's lock screen. Pick a destination, choose the
phrases, and save the image. Each phrase comes with its reading in katakana, so the app is
made for Japanese speakers and its UI is in Japanese only.

![Hellodex](public/og.png)

- 13 destinations and 15 phrases
- Images in the exact screen size of your phone, with room left for the clock and buttons
- No login. Images are drawn in the browser, and settings stay in its localStorage

## Development

You need Node 24 and pnpm 10. With [mise](https://mise.jdx.dev/), run `mise install`.

```sh
pnpm install
pnpm dev             # http://localhost:3000
scripts/check.sh     # everything CI runs: lint, format, types, tests, build
```

`pnpm install` also turns on a `pre-push` hook that runs `scripts/check.sh`.

Built with TanStack Start (React 19), Tailwind CSS v4 and shadcn/ui.

## Adding a language or a phrase

- **Language**: create `src/data/languages/<id>.ts` and add its entry to `LANGUAGES` in
  `src/data/languages.ts`. The id is an ISO 3166-1 country code and becomes the URL (`/th`).
- **Phrase**: append it to `PHRASES` in `src/data/phrases.ts`. Languages without a
  translation hide it. `pnpm data:report` lists what is missing.

Never change an existing id: it is part of URLs and of users' saved settings.

## Deployment

The app runs on Cloudflare Workers. Every push to `main` is checked and deployed by
`.github/workflows/deploy.yml`, which needs two repository secrets:

- `CLOUDFLARE_API_TOKEN`: a token made from the "Edit Cloudflare Workers" template
- `CLOUDFLARE_ACCOUNT_ID`

To deploy by hand, run `pnpm wrangler login` once and then `pnpm cf-deploy`.
