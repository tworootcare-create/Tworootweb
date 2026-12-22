import { createLazyLimiter } from "../rateLimit/lazyLimiter";

// Its own budget, apart from sign-in: failed sign-ins earlier must not lock
// someone out of changing their password once they are in.
const limiter = createLazyLimiter({
  limit: 10,
  window: "15 m",
  prefix: "staff-password-change",
  failClosedInProduction: true,
});

/** Limits password change tries per signed-in staff member. */
export async function checkPasswordChangeRateLimit(
  staffUserId: string,
): Promise<{ allowed: boolean }> {
  return { allowed: await limiter.check(staffUserId) };
}
