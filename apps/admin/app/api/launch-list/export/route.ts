import { exportLaunchSignupsToCsv, istSheetDateTime } from "@palmpocket/core";
import { launchFiltersFrom } from "../../../launch-list/_filters";
import { defineAdminRoute } from "../../_lib/defineAdminRoute";

/** The Launch list as a spreadsheet file, only the rows the filters match. */
export const GET = defineAdminRoute(
  { permission: "waitlist:view" },
  async ({ request }) => {
    const url = new URL(request.url);
    const csv = await exportLaunchSignupsToCsv(
      launchFiltersFrom(Object.fromEntries(url.searchParams)),
    );
    const today = istSheetDateTime(new Date()).slice(0, 10);
    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="launch-list-${today}.csv"`,
      },
    });
  },
);
