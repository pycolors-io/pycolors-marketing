import {
  ChangelogPage,
  type ChangelogRelease,
} from "@/content/blocks/data/changelog-page";
import { useCopy } from "@/lib/i18n/use-copy";

export function ChangelogPageExample({
  headingLevel,
}: {
  headingLevel?: 2 | 3 | 4 | 5 | 6;
}) {
  const t = useCopy();
  const dates = new Intl.DateTimeFormat(t.locale, {
    dateStyle: "long",
    timeZone: "UTC",
  });
  const releases: readonly ChangelogRelease[] = [
    {
      id: "focus",
      version: "2.4",
      date: "2026-03-19",
      dateLabel: dates.format(new Date("2026-03-19")),
      category: t("New"),
      title: t("A quieter space for focused work"),
      summary: t(
        "Pin the views you use most and keep the rest one click away. The workspace remembers your selection between visits.",
      ),
    },
    {
      id: "search",
      version: "2.3",
      date: "2026-03-05",
      dateLabel: dates.format(new Date("2026-03-05")),
      category: t("Improved"),
      title: t("Find your work faster"),
      summary: t(
        "Search across project names and saved views from the workspace toolbar.",
      ),
    },
    {
      id: "sync",
      version: "2.2.1",
      date: "2026-02-20",
      dateLabel: dates.format(new Date("2026-02-20")),
      category: t("Fixed"),
      title: t("More reliable draft recovery"),
      summary: t(
        "Unsaved text now stays available after an interrupted connection.",
      ),
    },
  ];

  return (
    <ChangelogPage
      heading={t("What’s new")}
      headingLevel={headingLevel}
      description={t("Release notes from the Atlas workspace.")}
      latestLabel={t("Latest release")}
      historyLabel={t("Earlier releases")}
      emptyMessage={t("No releases yet.")}
      releases={releases}
    />
  );
}
