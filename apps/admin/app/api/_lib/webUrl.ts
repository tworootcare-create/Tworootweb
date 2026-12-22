const DEFAULT_WEB_URL = "https://www.palmandpocket.com";

/** The storefront that emails link to (and load images from). */
export function webUrl(): string {
  return (process.env.WEB_APP_URL ?? DEFAULT_WEB_URL).replace(/\/$/, "");
}
