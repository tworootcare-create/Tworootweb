/**
 * Customer-facing lines for the unsubscribe pages. The API answers with a
 * reason code, the page shows the line from here.
 */

export const UNSUBSCRIBE_ERRORS = {
  LINK_INVALID:
    "This link doesn't look right. Open it again from the email, or write to us at info@palmandpocket.com.",
  LINK_EXPIRED:
    "This link has expired. Write to us at info@palmandpocket.com and we'll take you off the list.",
  RATE_LIMITED: "That was a lot of tries. Wait a few minutes and try again.",
  NETWORK: "We couldn't save that. Check your connection and try again.",
} as const;

export type UnsubscribeErrorReason = keyof typeof UNSUBSCRIBE_ERRORS;

export function unsubscribeErrorFor(reason: string | undefined): string {
  return reason && reason in UNSUBSCRIBE_ERRORS
    ? UNSUBSCRIBE_ERRORS[reason as UnsubscribeErrorReason]
    : UNSUBSCRIBE_ERRORS.NETWORK;
}
