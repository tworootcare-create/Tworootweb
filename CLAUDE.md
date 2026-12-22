# CLAUDE.md

Read this before touching anything in this repo. If a one-off instruction in chat conflicts with something here, ask.

## What this project is

Website and admin for **Palm & Pocket** (business: Tworoot Care, Jaipur), pocket-size skincare wipes for life on the move.
Right now the public sees one page: a coming soon page (a 24-hour dial in a denim pocket that runs to the visitor's own time, a product of the range at each moment) that collects mobile numbers for launch. Ads send
people to it. The shop (cart, checkout, orders, returns) is in the code but hidden, and still needs its own design.

## Ground rules

1. **Plan first** for features, schema changes, new dependencies, and anything touching sign-in, payments or discounts.
2. **Plain language in the admin.** See `.claude/skills/cms-plain-language/`.
3. **No duplicated logic.** Anything both apps need lives in `packages/core` or another shared package.
4. **Every feature ships with tests.** Never push with `--no-verify`.
5. **Never commit secrets.** `.env*` files are ignored, except `.env.example`, which stays in sync.
6. **Follow `docs/DATABASE_SCHEMA.md`.**
7. **Don't invent scope.** Check `docs/OPEN_DECISIONS.md`, flag what's missing.
8. **There is no Figma.** We propose the design, the owner approves it, then it gets built.
9. **No em dash** anywhere: code, comments, copy, docs.
10. **No medical claims.** Never say the wipes treat, heal or relieve anything unless it is on the approved label.
11. **`brand/` is confidential** and ignored by git. Never commit or publish files from it.

## Brand

- Denim `#2F5D98`, Sky Mist `#B7D4E8`, Pale Yellow `#FFF4B8`, Off White `#F8F9FA`. The sachet artwork keeps its printed
  `#084070`, never recolour the pack.
- Website type: Satoshi for everything (owner, 2026-12-22, replacing the brand book's Cormorant Garamond and Montserrat),
  self-hosted in `apps/web/app/fonts`. Headings weight 500, tracked tight. The logo is artwork and keeps its own lettering.
- Calm, clean, useful, never gimmicky. Everything is organised by moments: commute, gym, travel, work, outdoors.

## Layout

```
apps/web/      website. app/ontheway = coming soon page, app/(shop) = hidden shop
apps/admin/    admin. app/launch-list = signups
packages/      database, core (business rules), auth, emails, ui, config
docs/          ARCHITECTURE, DATABASE_SCHEMA, OPEN_DECISIONS
```

## Commands

`npm run dev`, `npm run build`, `npm test`, `npm run lint`, `npm run typecheck`.

- Database tests skip without `DATABASE_URL`. To run them, load `packages/database/.env` first.
- Local database: Postgres 17 in `.localdb` (port 54330). Start it with
  `/opt/homebrew/opt/postgresql@17/bin/pg_ctl -D .localdb -o "-p 54330 -k /tmp" -l .localdb/log start`
- Restart `npm run dev` after a migration.

## Accounts and deploys

- GitHub `tworootcare-create/Tworootweb` through the SSH alias `github-tworoot`. Vercel team `tworoot`. The token is
  `VERCEL_TOKEN` in the root `.env`: always pass `--token` and `--scope tworoot`, never a bare `vercel` command.
- Deploy by pushing to `main`, only when asked. Migrate production first (Vercel doesn't).
- Never read or print customer numbers from a real database, use counts only.

## Coming soon page rules

- Site mode `WAITLIST` in `SiteSetting` keeps the shop hidden. Changing it is the owner's call.
- There are no Insiders (owner, 2026-12-22). The launch list is the only signup list. Don't bring back member codes,
  an Insider discount or "join the movement" copy from the base platform.
- The page is about the whole brand, never one product (client, 2026-12-21).
- The page must stay prebuilt (no per-visit database reads) and light: ads send phones on slow networks.
- Never delay the Meta pixel script: ad landing page views drop at once if it loads late.
- Every page view, signup and custom event goes through the helpers in `apps/web/lib/analytics`. Never send a phone number to
  PostHog.

## Conventions

- Rate limits use `createLazyLimiter`. Meta server events go through `sendMetaEvent`, and share an event id with the browser.
- Admin pages start with `PageHeader` and use the kit in `apps/admin/app/_components/ui`. Lists use `AdminFilterBar` and
  `AdminPager`; a CSV export uses the same filters as its page.
- Messages use `useConfirm()` and `useToast()`, never `window.confirm`.
- Sizes on the website are rem, with one breakpoint, `desk:` (768px).
- Any new `SiteSetting` column must be on production before the push: every request reads that row.
- Never redirect sign-in pages from `proxy.ts`. Never import `posthog-js` at the top of a shared module.
- An order note must not start with `FAILED_DELIVERY_NOTE`'s words, or it gets cleared.
- Newer Next.js than most training data: check `node_modules/next/dist/docs/` before writing Next code.
- Some code comments mention docs that aren't in this repo (`COMMERCE_BUILD_PLAN.md`, `SECURITY_AND_DPDP.md`). They belonged to
  the base platform; the code itself is the reference.
