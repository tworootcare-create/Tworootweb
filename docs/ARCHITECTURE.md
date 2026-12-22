# Architecture

One repo, two Next.js apps, one Postgres database. The base came from an existing store platform, so cart, checkout,
coupons, returns, invoices and delivery already exist in code. They are hidden until launch.

The base platform's Insiders program (member codes, Insider discount and pricing mode, printed cards, invites,
Insider week) and its name and email waitlist were removed on 2026-12-22. The launch list (`LaunchSignup`) is the only
signup list. Offers come from coupons and the pre-order tiers only, and percentages are always worked out on the
original price.

## How a request flows

1. `apps/web/proxy.ts` looks at the site mode (saved in `SiteSetting`).
   - `WAITLIST`: every address shows or sends people to the coming soon page. Link tags (utm) are kept.
   - `PREORDERS`: shop open, orders are pre-orders.
   - `LIVE`: normal shop.
2. Pages read through `packages/core`. Apps never query the database for business rules on their own.
3. Prices, discounts and stock are always worked out on the server. The browser's numbers are never trusted.

## Coming soon page

- `/` is rewritten to `app/ontheway/[[...ad]]`. `/?for=gym` shows the gym headline, so an ad and its page match.
  Headlines live in `packages/core/src/launch/adVersions.ts`.
- Pages are prebuilt files, so a traffic spike from ads never touches the database. Only a signup does.
- `POST /api/launch` saves a mobile number once (`LaunchSignup.phone` is unique) with consent, ad version, city and link
  tags. It is rate limited. `POST /api/launch/moment` saves "where do you need it?" (any number of moments) into `LaunchSignup.moments`.
  After that the card offers sharing (the phone's share sheet, or WhatsApp).
- The dial, the pocket and the signup card are in `app/ontheway/_pocket`. The moments on the dial and their hours are in
  `day.ts`. Everything is SVG drawn by the server, so it shows before scripts load.

## Sign-in

Shoppers sign in with an email or a mobile number and a one-time code. Shoppers and staff use separate secrets and cookies
(`pp_session`, `pp_admin_session`), so one can never act as the other. Staff access is checked by permission in
`packages/auth`.

## Email links

Unsubscribe links in newsletters and admin emails are signed with `UNSUBSCRIBE_LINK_SECRET` (same value in web and admin),
see `packages/core/src/links`.
