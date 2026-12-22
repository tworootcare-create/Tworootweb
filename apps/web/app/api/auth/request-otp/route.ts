import {
  checkOtpRateLimit,
  getClientIp,
  getSiteSetting,
  isValidEmail,
  parseJsonBody,
  requestOtpChallenge,
  validatePhone,
} from "@palmpocket/core";
import { createEmailSender, renderOtpEmail } from "@palmpocket/emails";
import { NextResponse } from "next/server";
import { z } from "zod";
import { invalidInput } from "../../_lib/invalidInput";
import { deliverPhoneCode, planPhoneCode } from "../../_lib/phoneCodeDelivery";

// Sign-in codes. Email: a real code by email (Resend). SMS: a real code
// through MSG91 once its settings are in place. WhatsApp: a real code through
// Gupshup once its sign-in template is on in admin. Before that, SMS and
// WhatsApp use a static code from OTP_STATIC_CODE, refused on the live
// production site (packages/core/src/otp/staticOtp.ts).

const bodySchema = z.object({
  identifier: z.string().trim().min(1).max(254),
  channel: z.enum(["EMAIL", "SMS", "WHATSAPP"]),
  // SIGNUP: checking a contact without signing in.
  purpose: z.enum(["LOGIN", "SIGNUP"]).default("LOGIN"),
});

const RESEND_AFTER_SECONDS = 30;

export async function POST(request: Request) {
  const parsed = await parseJsonBody(request, bodySchema);
  if (!parsed.ok) return invalidInput();
  const { channel, purpose } = parsed.data;
  let identifier = parsed.data.identifier;

  const setting = await getSiteSetting();
  if (channel === "EMAIL") {
    // Email codes switched off in admin (Settings > Sign-in codes).
    if (!setting.signInEmail)
      return NextResponse.json(
        { ok: false, reason: "EMAIL_OFF" },
        { status: 400 },
      );
    identifier = identifier.toLowerCase();
    if (!isValidEmail(identifier)) {
      return NextResponse.json(
        { ok: false, reason: "INVALID_EMAIL" },
        { status: 400 },
      );
    }
  } else {
    const phone = validatePhone(identifier, {
      allowInternational: setting.allowInternationalPhone,
    });
    if (!phone.valid || !phone.e164) {
      return NextResponse.json(
        { ok: false, reason: "INVALID_PHONE" },
        { status: 400 },
      );
    }
    identifier = phone.e164;
  }

  const plan =
    channel === "EMAIL" ? null : await planPhoneCode(channel, setting);
  if (plan && !plan.ok)
    return NextResponse.json(
      { ok: false, reason: plan.reason },
      { status: 400 },
    );
  const fixedCode = plan?.fixedCode;

  const requestIp = getClientIp(request);
  const { allowed } = await checkOtpRateLimit(identifier, requestIp);
  if (!allowed) {
    return NextResponse.json(
      { ok: false, reason: "RATE_LIMITED" },
      { status: 429 },
    );
  }

  const secret = process.env.OTP_HASH_SECRET;
  if (!secret) throw new Error("OTP_HASH_SECRET is not set");

  const { code, expiresAt } = await requestOtpChallenge(
    {
      identifier,
      channel,
      purpose,
      requestIp: requestIp ?? undefined,
    },
    secret,
    fixedCode,
  );

  if (channel === "EMAIL") {
    try {
      await createEmailSender().send(identifier, renderOtpEmail(code));
    } catch (error) {
      console.error("[otp] email send failed", error);
      return NextResponse.json(
        { ok: false, reason: "SEND_FAILED" },
        { status: 502 },
      );
    }
  }
  // Phone: tries the asked-for channel, then the other one if it fails.
  let sentVia: string = channel;
  if (plan) {
    const sent = await deliverPhoneCode(plan, identifier, code);
    if (!sent.ok)
      return NextResponse.json(
        { ok: false, reason: sent.reason },
        { status: 502 },
      );
    sentVia = sent.sentVia;
  }

  return NextResponse.json({
    ok: true,
    identifier,
    // The channel the code really went by (the backup when the first failed).
    sentVia,
    expiresAt,
    resendAfterSeconds: RESEND_AFTER_SECONDS,
  });
}
