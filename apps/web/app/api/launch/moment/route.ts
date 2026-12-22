import {
  LAUNCH_MOMENTS,
  checkWaitlistRateLimit,
  getClientIp,
  parseJsonBody,
  saveLaunchMoments,
} from "@palmpocket/core";
import { NextResponse } from "next/server";
import { z } from "zod";
import { invalidInput } from "../../_lib/invalidInput";

const bodySchema = z.object({
  id: z.string().min(10).max(40),
  moments: z.array(z.enum(LAUNCH_MOMENTS)).min(1).max(LAUNCH_MOMENTS.length),
});

/** "Where do you need it?", any number of moments, right after signing up. */
export async function POST(request: Request) {
  const parsed = await parseJsonBody(request, bodySchema);
  if (!parsed.ok) return invalidInput();
  // Own bucket, so changing your answer never uses up signups on a shared
  // mobile network.
  const { allowed } = await checkWaitlistRateLimit(
    `moment:${getClientIp(request) ?? "unknown"}`,
  );
  if (!allowed)
    return NextResponse.json(
      { ok: false, reason: "RATE_LIMITED" },
      { status: 429 },
    );
  const saved = await saveLaunchMoments(parsed.data.id, parsed.data.moments);
  return NextResponse.json({ ok: saved }, { status: saved ? 200 : 404 });
}
