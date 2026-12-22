/** The site's public address, for links in messages. */
export function publicSiteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL ??
    process.env.WEB_APP_URL ??
    "https://www.palmandpocket.com"
  ).replace(/\/$/, "");
}
