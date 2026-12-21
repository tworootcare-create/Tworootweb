# Palm & Pocket

Website and admin for Palm & Pocket (Tworoot Care, Jaipur).

- `apps/web`: the website. Right now visitors see only the coming soon page. The shop is built behind it.
- `apps/admin`: where the team manages the site and sees the launch list.
- `packages/*`: shared code (database, pricing, sign-in, emails).

## Run it

1. Copy `.env.example` values into `packages/database/.env`, `apps/web/.env.local` and `apps/admin/.env.local`.
2. `npm install`
3. From `packages/database`: `npx prisma migrate deploy`, then `npm run db:seed`
4. `npm run dev`: website on http://localhost:3000, admin on http://localhost:3001

Read `CLAUDE.md` before changing anything. Open items are in `docs/OPEN_DECISIONS.md`.
