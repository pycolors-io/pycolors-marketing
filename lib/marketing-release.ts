/** Metadata for the release already announced in the public Changelog. */
export const LATEST_MARKETING_RELEASE = {
  version: "1.36.0",
  headline: "Build a launch site with Kitebase and share your theme",
  dateISO: "2026-12-11",
  dateLabel: "Fri 11 Dec 2026",
} as const;

export const MARKETING_RELEASE_HREF = `/changelog#release-v${LATEST_MARKETING_RELEASE.version.replaceAll(".", "-")}`;
