import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Private unsubscribe links, so a reader can stop emails without signing in.
 * The token is an id, an expiry and an HMAC over both plus the link's
 * purpose, so a newsletter token can't be used on an admin Email address and
 * nobody can forge a link for someone else. Secret: UNSUBSCRIBE_LINK_SECRET
 * (web and admin).
 *
 * "newsletter": the id is the NewsletterSubscriber's. "email": the id is the
 * address (base64url), for admin Email sends.
 */
export type UnsubscribeLinkPurpose = "newsletter" | "email";

// Unsubscribe links must keep working for as long as the email exists.
const LINK_DAYS = 365 * 5;
const MIN_SECRET_LENGTH = 32;

function sign(
  purpose: UnsubscribeLinkPurpose,
  id: string,
  expires: number,
  secret: string,
): string {
  return createHmac("sha256", secret)
    .update(`${purpose}:${id}:${expires}`)
    .digest("base64url");
}

function assertSecret(secret: string | undefined): string {
  if (!secret || secret.length < MIN_SECRET_LENGTH) {
    throw new Error(
      `UNSUBSCRIBE_LINK_SECRET must be set (at least ${MIN_SECRET_LENGTH} characters)`,
    );
  }
  return secret;
}

export function createUnsubscribeToken(
  purpose: UnsubscribeLinkPurpose,
  id: string,
  secret: string | undefined,
  now: Date = new Date(),
): string {
  const expires = Math.floor(now.getTime() / 1000) + LINK_DAYS * 24 * 60 * 60;
  const signature = sign(purpose, id, expires, assertSecret(secret));
  return `${id}.${expires}.${signature}`;
}

export type VerifyUnsubscribeResult =
  { ok: true; id: string } | { ok: false; reason: "INVALID" | "EXPIRED" };

export function verifyUnsubscribeToken(
  purpose: UnsubscribeLinkPurpose,
  token: string,
  secret: string | undefined,
  now: Date = new Date(),
): VerifyUnsubscribeResult {
  const parts = token.split(".");
  if (parts.length !== 3) return { ok: false, reason: "INVALID" };
  const [id, expiresRaw, signature] = parts as [string, string, string];
  const expires = Number(expiresRaw);
  if (!id || !Number.isInteger(expires)) {
    return { ok: false, reason: "INVALID" };
  }
  const expected = Buffer.from(
    sign(purpose, id, expires, assertSecret(secret)),
  );
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) {
    return { ok: false, reason: "INVALID" };
  }
  if (expires * 1000 < now.getTime()) return { ok: false, reason: "EXPIRED" };
  return { ok: true, id };
}
