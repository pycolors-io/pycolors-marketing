/** Metadata for the release already announced in the public Changelog. */
export const LATEST_MARKETING_RELEASE = {
  version: "1.37.0",
  headline: "Python themes, Plotly reports and complete SaaS pages",
  dateISO: "2026-12-18",
  dateLabel: "Fri 18 Dec 2026",
} as const;

export const MARKETING_RELEASE_HREF = `/changelog#release-v${LATEST_MARKETING_RELEASE.version.replaceAll(".", "-")}`;
