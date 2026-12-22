# Open items

## Before ads start

- Meta pixel ID and Conversions API token.
- Vercel Pro: the free plan is for non-commercial sites.
- Who sends the launch message (WhatsApp or SMS provider). India needs template approval (WhatsApp) or DLT registration
  (SMS), which can take days to weeks. Signups are being collected either way.
- Try the coming soon page on real phones.

## Product and label

- Sachet label: "temperatur" typo, "Matricaria Spearmint" may be two ingredients missing a comma, no customer care phone.
- Selling unit and pack sizes (single, box of 10, mixed).
- Batch number and expiry tracking in stock.

## Shop

- Shop and admin design: ours to propose, owner approves before it is built.
- Hidden shop pages still use the base layout, with sports wording and missing photos. Do not open the shop before they
  are redone.
- Terms, warranty and refunds text needs rewriting for a skincare product and a legal read.
- When the shop opens, add back the scheduled jobs in `apps/web/vercel.json` (needs Vercel Pro):
  `/api/cron/release-orders` every 15 minutes, `/api/cron/review-requests` daily, `/api/cron/meta-resend` hourly.

## Decided

- 2026-12-22: no Insiders. The base platform's Insiders program and its name and email waitlist are removed (code,
  admin pages, website sections, database tables). Use plain words like "customers" or "launch list" instead.

- 2026-12-22: the dial shows the range (face wipes, face mist, sunscreen stick, hand cream, deodorant). Confirm these are
  products the brand really plans, since visitors read them as coming. Type is Satoshi (picked from six options on the page).

- 2026-12-21: no Shopify. Site blue is the brand book's `#2F5D98`; the printed sachet keeps its own blue. Signup asks for a
  mobile number only.
- 2026-12-21 (client): the coming soon page is about the brand, not the first product. The sachet was replaced by "the hours
  in between": a 24-hour dial with AM and PM lit, sitting in a denim pocket.
