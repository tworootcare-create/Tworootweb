import {
  AD_VERSIONS,
  LAUNCH_MOMENTS,
  LAUNCH_MOMENT_LABELS,
  adVersionOf,
  describeSource,
  formatIstDateTime,
  getLaunchListStats,
  listLaunchLinkSources,
  listLaunchSignups,
} from "@palmpocket/core";
import { requirePageSession } from "../_lib/requirePageSession";
import { pageWindow, parsePage, trimPage } from "../_lib/pagination";
import {
  AdminBadge,
  AdminButton,
  AdminFilterBar,
  AdminPager,
  AdminStat,
  AdminTable,
  AdminTableCell,
  AdminTableHead,
  AdminTableHeaderCell,
  AdminTableRow,
  EmptyState,
  FilterDates,
  FilterSearch,
  FilterSelect,
  PageHeader,
} from "../_components/ui";
import { launchFilterQuery, launchFiltersFrom } from "./_filters";

export default async function LaunchListPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  await requirePageSession("waitlist:view");
  const params = await searchParams;
  const page = parsePage(params.page);
  const filters = launchFiltersFrom(params);
  const query = launchFilterQuery(filters);
  const active = query !== "";
  const [stats, sources, list] = await Promise.all([
    getLaunchListStats(),
    listLaunchLinkSources(),
    listLaunchSignups(filters, pageWindow(page)),
  ]);
  const { rows, hasNext } = trimPage(list.rows);
  const top = stats.moments[0];

  return (
    <main className="flex flex-col gap-6">
      <PageHeader
        title="Launch list"
        description="People who left their mobile number on the coming soon page, newest first."
      />
      {stats.total === 0 ? (
        <EmptyState
          title="Nobody yet"
          description="Numbers show up here as soon as someone signs up on the coming soon page."
        />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            <AdminStat label="On the list" value={stats.total} />
            <AdminStat
              label="Joined in the last 7 days"
              value={stats.joinedLast7Days}
            />
            <AdminStat
              label="Would use it most"
              value={top ? LAUNCH_MOMENT_LABELS[top.moment] : "-"}
              note={
                stats.moments
                  .map((m) => `${LAUNCH_MOMENT_LABELS[m.moment]} ${m.count}`)
                  .join(", ") || "Nobody has answered yet"
              }
            />
          </div>
          <AdminFilterBar
            pathname="/launch-list"
            active={active}
            actions={
              <a href={`/api/launch-list/export${query ? `?${query}` : ""}`}>
                <AdminButton type="button" variant="secondary">
                  {active ? "Export these as CSV" : "Export as CSV"}
                </AdminButton>
              </a>
            }
          >
            <FilterSearch
              label="Mobile number or city"
              defaultValue={filters.search}
              placeholder="e.g. 98765 or Mumbai"
            />
            <FilterSelect
              label="Would use it most"
              name="moment"
              allLabel="Any answer"
              defaultValue={filters.moment}
              options={[
                ...LAUNCH_MOMENTS.map((value) => ({
                  value,
                  label: LAUNCH_MOMENT_LABELS[value],
                })),
                { value: "NONE", label: "Not answered" },
              ]}
            />
            <FilterSelect
              label="Ad headline"
              name="ad"
              allLabel="Any headline"
              defaultValue={filters.adVersion}
              options={[
                ...Object.entries(AD_VERSIONS).map(([value, version]) => ({
                  value,
                  label: version.label,
                })),
                { value: "plain", label: "Normal headline" },
              ]}
            />
            <FilterSelect
              label="Link source"
              name="source"
              allLabel="Any source"
              defaultValue={filters.linkSource}
              options={[
                { value: "direct", label: "No tracked link" },
                ...sources.map((s) => ({ value: s, label: s })),
              ]}
            />
            <FilterDates label="Joined" from={filters.from} to={filters.to} />
          </AdminFilterBar>
          <p className="text-sm text-brand-blue/70">
            {active
              ? `${list.total} match these filters`
              : `${list.total} in total`}
          </p>
          {rows.length === 0 ? (
            <EmptyState title="Nobody matches these filters" />
          ) : (
            <AdminTable>
              <AdminTableHead>
                <AdminTableHeaderCell>Mobile number</AdminTableHeaderCell>
                <AdminTableHeaderCell>Would use it most</AdminTableHeaderCell>
                <AdminTableHeaderCell>Ad headline</AdminTableHeaderCell>
                <AdminTableHeaderCell>Came from</AdminTableHeaderCell>
                <AdminTableHeaderCell>City</AdminTableHeaderCell>
                <AdminTableHeaderCell>Joined</AdminTableHeaderCell>
              </AdminTableHead>
              <tbody>
                {rows.map((row) => {
                  const version = adVersionOf(row.adVersion);
                  return (
                    <AdminTableRow key={row.id}>
                      <AdminTableCell>
                        {row.phone}
                        {row.unsubscribedAt ? (
                          <span className="ml-2">
                            <AdminBadge tone="problem">Opted out</AdminBadge>
                          </span>
                        ) : null}
                      </AdminTableCell>
                      <AdminTableCell>
                        {row.moments.length
                          ? row.moments
                              .map((m) => LAUNCH_MOMENT_LABELS[m])
                              .join(", ")
                          : "-"}
                      </AdminTableCell>
                      <AdminTableCell>
                        {version ? AD_VERSIONS[version].label : "Normal"}
                      </AdminTableCell>
                      <AdminTableCell>
                        {describeSource(row)}
                        {row.utmCampaign ? ` (${row.utmCampaign})` : ""}
                      </AdminTableCell>
                      <AdminTableCell>{row.city ?? "-"}</AdminTableCell>
                      <AdminTableCell>
                        {formatIstDateTime(row.submittedAt)}
                      </AdminTableCell>
                    </AdminTableRow>
                  );
                })}
              </tbody>
            </AdminTable>
          )}
          <AdminPager
            pathname="/launch-list"
            page={page}
            hasNext={hasNext}
            params={Object.fromEntries(new URLSearchParams(query))}
          />
        </>
      )}
    </main>
  );
}
