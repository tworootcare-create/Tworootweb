import {
  AD_VERSIONS,
  LAUNCH_MOMENTS,
  filterDate,
  filterOneOf,
  filterQuery,
  filterText,
  type AdVersionKey,
  type LaunchListFilters,
} from "@palmpocket/core";

const AD_KEYS = Object.keys(AD_VERSIONS) as AdVersionKey[];

/** Reads the Launch list filters from the page's (or CSV link's) address. */
export function launchFiltersFrom(
  params: Record<string, string | undefined>,
): LaunchListFilters {
  return {
    search: filterText(params.q),
    moment: filterOneOf(params.moment, [...LAUNCH_MOMENTS, "NONE"]),
    adVersion: filterOneOf(params.ad, [...AD_KEYS, "plain"]),
    linkSource: filterText(params.source, 60),
    from: filterDate(params.from),
    to: filterDate(params.to),
  };
}

/** The same filters back as an address, for the pager and the CSV link. */
export function launchFilterQuery(filters: LaunchListFilters): string {
  return filterQuery({
    q: filters.search,
    moment: filters.moment,
    ad: filters.adVersion,
    source: filters.linkSource,
    from: filters.from,
    to: filters.to,
  });
}
