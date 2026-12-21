import {
  adVersionOf,
  checkWaitlistRateLimit,
  getClientIp,
  getCurrentConsentVersion,
  joinLaunchList,
  metaRequestContext,
  parseJsonBody,
  readGeoHeaders,
  sanitizeAttribution,
  sendMetaLead,
} from "@palmpocket/core";
import { NextResponse } from "next/server";
import { z } from "zod";
import { HONEYPOT_FIELD, isHoneypotHit } from "../../../lib/honeypot";
import { invalidInput } from "../_lib/invalidInput";
import { runInBackground } from "../_lib/sendWelcomeEmail";

// Which wording under the button the person agreed to. Bump it whenever that
// line changes (TearPage.tsx).
const CONSENT_WORDING = "launch-v1";

const bodySchema = z.object({
  phone: z.string().max(40).default(""),
  adVersion: z.string().max(20).nullish(),
  // Hidden field. Filled means a bot: say yes, save nothing.
  [HONEYPOT_FIELD]: z.string().optional(),
  attribution: z.unknown().optional(),
  // Shared with the browser pixel so Meta counts the signup once.
  eventId: z.string().max(64).optional(),
});

/** Coming soon page signup: one mobile number. */
export async function POST(request: Request) {
  const parsed = await parseJsonBody(request, bodySchema);
  if (!parsed.ok) return invalidInput();
  const body = parsed.data;
  if (isHoneypotHit(body[HONEYPOT_FIELD], "launch"))
    return NextResponse.json({ ok: true, alreadyJoined: true });

  const ip = getClientIp(request) ?? undefined;
  const { allowed } = await checkWaitlistRateLimit(ip ?? "unknown");
  if (!allowed)
    return NextResponse.json(
      { ok: false, reason: "RATE_LIMITED" },
      { status: 429 },
    );

  const adVersion = adVersionOf(body.adVersion);
  const result = await joinLaunchList({
    phone: body.phone,
    adVersion,
    consentVersion: `${CONSENT_WORDING}:${await getCurrentConsentVersion(["privacy"])}`,
    attribution: sanitizeAttribution(body.attribution),
    geo: readGeoHeaders(request.headers),
  });
  if (!result.ok)
    return NextResponse.json(
      { ok: false, reason: result.reason },
      { status: 400 },
    );
  if (result.alreadyJoined)
    return NextResponse.json({ ok: true, alreadyJoined: true });

  // No event id means they declined ad cookies: Meta hears nothing.
  const { eventId } = body;
  if (eventId)
    runInBackground(() =>
      sendMetaLead({
        eventId,
        phone: result.phone,
        ip,
        contentName: adVersion ? `coming_soon_${adVersion}` : "coming_soon",
        ...metaRequestContext(request),
      }),
    );
  return NextResponse.json({ ok: true, alreadyJoined: false, id: result.id });
}
