import {
  LAUNCH_MOMENTS,
  checkWaitlistRateLimit,
  getClientIp,
  parseJsonBody,
  saveLaunchMoment,
} from "@palmpocket/core";
import { NextResponse } from "next/server";
import { z } from "zod";
import { invalidInput } from "../../_lib/invalidInput";

const bodySchema = z.object({
  id: z.string().min(10).max(40),
  moment: z.enum(LAUNCH_MOMENTS),
});

/** "Where would you reach for it most?", tapped right after signing up. */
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
  const saved = await saveLaunchMoment(parsed.data.id, parsed.data.moment);
  return NextResponse.json({ ok: saved }, { status: saved ? 200 : 404 });
}
