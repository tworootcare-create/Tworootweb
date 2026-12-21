import { unstable_cache } from "next/cache";
import { getMetaSettings } from "@palmpocket/core";

// Meta's domain verification tag (admin, Meta tracking). Meta looks for it on
// the homepage to confirm we own palmandpocket.com. Cached for an hour; saving the code
// in admin pings the storefront so it shows on the next page build.
const cachedDomainCode = unstable_cache(
  async () => (await getMetaSettings()).domainVerification,
  ["meta-domain-verification"],
  { revalidate: 3600, tags: ["catalog"] },
);

export async function MetaDomainTag() {
  const code = await cachedDomainCode().catch(() => null);
  if (!code || !/^[a-z0-9]{10,64}$/.test(code)) return null;
  return <meta name="facebook-domain-verification" content={code} />;
}
