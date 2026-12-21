# Database rules

The schema is `packages/database/prisma/schema.prisma`. The rules it can't show:

- **Soft deletes** (`deletedAt`) on anything a shopper can see. Lists and counts filter `deletedAt: null`.
- **Price snapshots** on order lines. A later price change never changes an old order.
- **Audit row** for every admin action on money, stock or access, in the same transaction.
- **Money** is `Decimal`, worked out in paise. Never a float.
- **Status changes** use a transaction that checks the old status first, and write history in the same transaction.
- **Discounts** are rows with typed rules (`DiscountRule`), not free-form code. Limits are enforced inside the order
  transaction.

## Migrations, versioning, and rollback

- Migrations are append-only once pushed. Fix a mistake with a new one.
- Prefer adding over changing. To rename or drop, add the new column, move the data, ship, then drop later.
- Vercel does not run migrations. Migrate production before pushing code that needs the change:
  `DIRECT_URL="<prod>" npx prisma migrate deploy` from `packages/database`.
- Never `prisma db push` or `migrate reset`.
