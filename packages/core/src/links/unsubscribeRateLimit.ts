import { createLazyLimiter } from "../rateLimit/lazyLimiter";

// The unsubscribe links in newsletters and admin emails. 10 tries per
// 10 minutes per IP is plenty for a person and blunts anyone hammering tokens.
const limiter = createLazyLimiter({
  limit: 10,
  window: "10 m",
  prefix: "unsubscribe-link",
});

export async function checkUnsubscribeRateLimit(
  identifier: string,
): Promise<{ allowed: boolean }> {
  return { allowed: await limiter.check(identifier) };
}
