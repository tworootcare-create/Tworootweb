import { prisma } from "@palmpocket/database";
import type { LaunchMoment, Prisma } from "@palmpocket/database";
import type { Attribution, GeoLocation } from "../analytics/attribution";
import { istDayRange } from "../admin/listFilters";
import { istSheetDateTime } from "../dates/istFormat";
import { validatePhone } from "../validation/phone";
import type { AdVersionKey } from "./adVersions";

/** Answers to "Where do you need it?", as staff see them. */
export const LAUNCH_MOMENT_LABELS: Record<LaunchMoment, string> = {
  COMMUTE: "Commute",
  GYM: "Gym",
  TRAVEL: "Flights and trips",
  WORK: "At work",
  OUTDOORS: "Outdoors",
};
export const LAUNCH_MOMENTS = Object.keys(
  LAUNCH_MOMENT_LABELS,
) as LaunchMoment[];

export interface JoinLaunchListInput {
  phone: string;
  adVersion: AdVersionKey | null;
  consentVersion: string;
  attribution?: Partial<Attribution>;
  geo?: Partial<GeoLocation>;
}

export type JoinLaunchListResult =
  | { ok: true; alreadyJoined: true }
  | { ok: true; alreadyJoined: false; id: string; phone: string }
  | { ok: false; reason: "INVALID_PHONE" };

/** Adds an Indian mobile number to the launch list. One row per number. */
export async function joinLaunchList(
  input: JoinLaunchListInput,
): Promise<JoinLaunchListResult> {
  const checked = validatePhone(input.phone, { allowInternational: false });
  if (!checked.valid || !checked.e164)
    return { ok: false, reason: "INVALID_PHONE" };
  const phone = checked.e164;

  // One statement, so two taps (or two tabs) at the same moment still make
  // one row and only one of them counts as new.
  const [created] = await prisma.launchSignup.createManyAndReturn({
    data: [
      {
        phone,
        adVersion: input.adVersion,
        consentVersion: input.consentVersion,
        country: input.geo?.country ?? null,
        region: input.geo?.region ?? null,
        city: input.geo?.city ?? null,
        referrerHost: input.attribution?.referrerHost ?? null,
        utmSource: input.attribution?.utmSource ?? null,
        utmMedium: input.attribution?.utmMedium ?? null,
        utmCampaign: input.attribution?.utmCampaign ?? null,
        utmContent: input.attribution?.utmContent ?? null,
      },
    ],
    skipDuplicates: true,
    select: { id: true },
  });
  if (created) return { ok: true, alreadyJoined: false, id: created.id, phone };

  // Someone who had opted out and signs up again wants the news after all.
  await prisma.launchSignup.updateMany({
    where: { phone, unsubscribedAt: { not: null } },
    data: { unsubscribedAt: null, consentVersion: input.consentVersion },
  });
  return { ok: true, alreadyJoined: true };
}

const MOMENT_WINDOW_MS = 60 * 60_000;

/**
 * Saves where they would use it, any number of moments (the latest answer
 * replaces the last). The id is only given to the browser that just signed
 * up, and stops working after an hour.
 */
export async function saveLaunchMoments(
  id: string,
  moments: LaunchMoment[],
): Promise<boolean> {
  const { count } = await prisma.launchSignup.updateMany({
    where: {
      id,
      submittedAt: { gte: new Date(Date.now() - MOMENT_WINDOW_MS) },
    },
    data: { moments: [...new Set(moments)] },
  });
  return count > 0;
}

export interface LaunchListFilters {
  /** Part of the mobile number, or the city. */
  search?: string;
  moment?: LaunchMoment | "NONE";
  /** An ad version, or "plain" for the page without one. */
  adVersion?: AdVersionKey | "plain";
  /** The link's utm_source, or "direct" for none. */
  linkSource?: string;
  /** India dates, YYYY-MM-DD, inclusive. */
  from?: string;
  to?: string;
}

export function launchListWhere(
  filters: LaunchListFilters = {},
): Prisma.LaunchSignupWhereInput {
  const and: Prisma.LaunchSignupWhereInput[] = [];
  const search = filters.search?.trim();
  if (search) {
    const digits = search.replace(/\D/g, "");
    and.push({
      OR: [
        { city: { contains: search, mode: "insensitive" } },
        ...(digits ? [{ phone: { contains: digits } }] : []),
      ],
    });
  }
  if (filters.moment)
    and.push(
      filters.moment === "NONE"
        ? { moments: { isEmpty: true } }
        : { moments: { has: filters.moment } },
    );
  if (filters.adVersion)
    and.push({
      adVersion: filters.adVersion === "plain" ? null : filters.adVersion,
    });
  if (filters.linkSource)
    and.push({
      utmSource: filters.linkSource === "direct" ? null : filters.linkSource,
    });
  const joined = istDayRange(filters.from, filters.to);
  if (joined) and.push({ submittedAt: joined });
  return and.length ? { AND: and } : {};
}

export async function listLaunchSignups(
  filters: LaunchListFilters,
  page: { skip: number; take: number },
) {
  const where = launchListWhere(filters);
  const [rows, total] = await Promise.all([
    prisma.launchSignup.findMany({
      where,
      orderBy: [{ submittedAt: "desc" }, { id: "desc" }],
      ...page,
    }),
    prisma.launchSignup.count({ where }),
  ]);
  return { rows, total };
}

export async function listLaunchLinkSources(): Promise<string[]> {
  const rows = await prisma.launchSignup.groupBy({
    by: ["utmSource"],
    where: { utmSource: { not: null } },
    orderBy: { utmSource: "asc" },
  });
  return rows.flatMap((r) => (r.utmSource ? [r.utmSource] : []));
}

export async function getLaunchListStats(now = new Date()) {
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60_000);
  const [total, joinedLast7Days, byMoment] = await Promise.all([
    prisma.launchSignup.count(),
    prisma.launchSignup.count({ where: { submittedAt: { gte: weekAgo } } }),
    // Each person counts once for every moment they picked.
    prisma.$queryRaw<{ moment: LaunchMoment; count: bigint }[]>`
      SELECT unnest("moments") AS moment, COUNT(*) AS count
      FROM "LaunchSignup" GROUP BY 1`,
  ]);
  const moments = byMoment
    .map((r) => ({ moment: r.moment, count: Number(r.count) }))
    .sort((a, b) => b.count - a.count);
  return { total, joinedLast7Days, moments };
}

/** Quotes a value and stops a spreadsheet from running it as a formula. */
function csvCell(value: string | null): string {
  const text = value ?? "";
  const safe = /^[=@\-\t\r]/.test(text) ? `'${text}` : text;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

/** Everyone matching the filters, for the admin CSV download. */
export async function exportLaunchSignupsToCsv(
  filters: LaunchListFilters = {},
): Promise<string> {
  const rows = await prisma.launchSignup.findMany({
    where: launchListWhere(filters),
    orderBy: [{ submittedAt: "desc" }, { id: "desc" }],
  });
  const header = [
    "Mobile number",
    "Needs it for",
    "Ad version",
    "City",
    "Region",
    "Country",
    "Came from",
    "Link source",
    "Link medium",
    "Campaign",
    "Link content",
    "Joined (India time)",
    "Status",
  ];
  const lines = rows.map((r) =>
    [
      r.phone,
      r.moments.map((m) => LAUNCH_MOMENT_LABELS[m]).join("; "),
      r.adVersion,
      r.city,
      r.region,
      r.country,
      r.referrerHost,
      r.utmSource,
      r.utmMedium,
      r.utmCampaign,
      r.utmContent,
      istSheetDateTime(r.submittedAt),
      r.unsubscribedAt ? "Opted out" : "On the list",
    ]
      .map(csvCell)
      .join(","),
  );
  return [header.join(","), ...lines].join("\n");
}
