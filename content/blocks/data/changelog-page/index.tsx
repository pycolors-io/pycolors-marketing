import { Badge, cn } from "@pycolors/ui";

export interface ChangelogRelease {
  /** Stable and unique within this changelog. */
  id: string;
  version: string;
  /** Date or timestamp, in ISO format. */
  date: string;
  dateLabel: string;
  title: string;
  summary: string;
  category: string;
}

export interface ChangelogPageProps {
  heading: string;
  description: string;
  latestLabel: string;
  historyLabel: string;
  emptyMessage: string;
  /** Pass releases in display order, newest first. */
  releases: readonly ChangelogRelease[];
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  className?: string;
}

export function ChangelogPage({
  heading,
  description,
  latestLabel,
  historyLabel,
  emptyMessage,
  releases: [latest, ...history],
  headingLevel = 2,
  className,
}: ChangelogPageProps) {
  const Heading = `h${headingLevel}` as const;
  const Subheading = `h${Math.min(headingLevel + 1, 6)}` as
    "h3" | "h4" | "h5" | "h6";

  return (
    <section
      aria-label={heading}
      className={cn("@container min-w-0 text-foreground", className)}
    >
      <header className="mx-auto max-w-xl px-2 py-8 text-center @xl:py-12">
        <Heading className="text-4xl font-semibold leading-none tracking-[-0.06em] text-balance @xl:text-6xl">
          {heading}
        </Heading>
        <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-muted-foreground text-pretty @xl:text-base">
          {description}
        </p>
      </header>
      {latest ? (
        <div className="mx-auto max-w-3xl space-y-8 @xl:space-y-12">
          <div className="relative isolate overflow-hidden rounded-[1.75rem] border border-border bg-muted/40 p-5 @xl:p-9">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -end-24 -top-32 -z-10 size-96 rounded-full bg-[radial-gradient(circle_at_center,var(--foreground),transparent_67%)] opacity-[0.07]"
            />
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
              <Badge variant="outline" className="rounded-full bg-background">
                {latestLabel}
              </Badge>
              <time dateTime={latest.date} className="text-muted-foreground">
                {latest.dateLabel}
              </time>
            </div>
            <p className="mt-7 font-mono text-xs text-muted-foreground">
              {latest.version}
            </p>
            <Subheading className="mt-2 max-w-xl text-2xl font-semibold tracking-tight text-balance wrap-anywhere @xl:text-4xl">
              {latest.title}
            </Subheading>
            <p className="mt-3 max-w-lg text-sm leading-6 text-muted-foreground wrap-anywhere">
              {latest.summary}
            </p>
          </div>
          {history.length > 0 && (
            <section aria-label={historyLabel}>
              <Subheading className="text-xl font-semibold tracking-tight">
                {historyLabel}
              </Subheading>
              <ol className="mt-3 divide-y divide-border border-y border-border">
                {history.map((release) => (
                  <li
                    key={release.id}
                    className="grid min-w-0 gap-2 py-5 @xl:grid-cols-[9rem_minmax(0,1fr)] @xl:gap-5"
                  >
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground @xl:flex-col @xl:items-start">
                      <span className="font-mono">{release.version}</span>
                      <time dateTime={release.date}>{release.dateLabel}</time>
                    </div>
                    <details className="group min-w-0">
                      <summary className="cursor-pointer rounded-sm text-sm font-medium wrap-anywhere focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
                        {release.title}{" "}
                        <Badge variant="outline" className="ms-1 rounded-full">
                          {release.category}
                        </Badge>
                      </summary>
                      <p className="mt-3 text-sm leading-6 text-muted-foreground wrap-anywhere">
                        {release.summary}
                      </p>
                    </details>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>
      ) : (
        <p className="py-8 text-center text-sm text-muted-foreground">
          {emptyMessage}
        </p>
      )}
    </section>
  );
}
