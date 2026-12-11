import { useId, type ReactNode } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  ChartNoAxesCombined,
  CircleDollarSign,
  LayoutDashboard,
  MousePointer2,
  UsersRound,
} from "lucide-react";
import {
  NativeSelect,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@pycolors/ui";
import { useCopy } from "@/lib/i18n/use-copy";
import type { AppearancePreferences } from "@/lib/appearance-contract";
import type { ThemeMode } from "@pycolors/color-engine";
import frame from "./theme-preview.module.css";
import styles from "./theme-partner-dashboard.module.css";

type Period = "november" | "october";
type Metric = "referrals" | "conversions";
export type PartnerView = { period: Period; metric: Metric };
export const INITIAL_PARTNER_VIEW: PartnerView = {
  period: "november",
  metric: "referrals",
};

// Each pair records referred visits and conversions in one part of the month.
type Results = readonly [number, number];
type Partner = {
  name: string;
  channel: string;
  fee: number;
  october: readonly [Results, Results, Results, Results];
  november: readonly [Results, Results, Results, Results];
};
const partners: readonly Partner[] = [
  {
    name: "Forma Journal",
    channel: "Editorial",
    fee: 16,
    october: [
      [52, 3],
      [74, 6],
      [66, 4],
      [91, 7],
    ],
    november: [
      [73, 5],
      [89, 8],
      [82, 6],
      [108, 9],
    ],
  },
  {
    name: "Relay Studio",
    channel: "Agency",
    fee: 22,
    october: [
      [56, 3],
      [39, 1],
      [72, 4],
      [64, 3],
    ],
    november: [
      [47, 2],
      [63, 3],
      [81, 7],
      [77, 6],
    ],
  },
  {
    name: "Margin Notes",
    channel: "Newsletter",
    fee: 14,
    october: [
      [36, 2],
      [51, 5],
      [33, 2],
      [57, 4],
    ],
    november: [
      [52, 5],
      [48, 4],
      [67, 7],
      [74, 6],
    ],
  },
  {
    name: "Fieldwork",
    channel: "Community",
    fee: 18,
    october: [
      [31, 1],
      [20, 1],
      [35, 2],
      [39, 2],
    ],
    november: [
      [25, 1],
      [36, 2],
      [42, 3],
      [59, 4],
    ],
  },
];

export function ThemePartnerDashboard({
  id,
  mode,
  appearance,
  view,
  onChange,
  workspaceControl,
}: {
  id: string;
  mode: ThemeMode;
  appearance: AppearancePreferences;
  view: PartnerView;
  onChange: (view: PartnerView) => void;
  workspaceControl: ReactNode;
}) {
  const tSite = useCopy();
  const fillId = useId();
  const rows = partners
    .map((partner) => {
      const weeks = partner[view.period];
      const visits = weeks.reduce((sum, week) => sum + week[0], 0);
      const sales = weeks.reduce((sum, week) => sum + week[1], 0);
      return { ...partner, visits, sales, commission: sales * partner.fee };
    })
    .sort((a, b) => b.visits - a.visits);
  const visits = rows.reduce((sum, row) => sum + row.visits, 0);
  const conversions = rows.reduce((sum, row) => sum + row.sales, 0);
  const commission = rows.reduce((sum, row) => sum + row.commission, 0);
  const numbers = new Intl.NumberFormat(tSite.locale);
  const money = new Intl.NumberFormat(tSite.locale, {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  });
  const formattedMoney = (value: number) =>
    money.format(value).replace(/\s/gu, "\u00a0");
  const totals = [
    { label: "Referrals", value: numbers.format(visits), Icon: MousePointer2 },
    {
      label: "Conversions",
      value: numbers.format(conversions),
      Icon: ChartNoAxesCombined,
    },
    {
      label: "Earned commission",
      value: formattedMoney(commission),
      Icon: CircleDollarSign,
    },
  ];
  const ticks = [
    "1–7",
    "8–14",
    "15–21",
    view.period === "november" ? "22–30" : "22–31",
  ];
  const series = ticks.map((_, i) =>
    rows.reduce(
      (sum, row) =>
        sum + row[view.period][i][view.metric === "referrals" ? 0 : 1],
      0,
    ),
  );
  const max = Math.max(...series);
  const step = max > 100 ? 100 : 10;
  const ceiling = Math.ceil(max / step) * step;
  const points = series.map(
    (y, i) =>
      [(i * 100) / (series.length - 1), 100 - (y * 100) / ceiling] as const,
  );
  const line = points
    .map(([x, y], i) => `${i === 0 ? "M" : "L"} ${x} ${y}`)
    .join(" ");
  const links = [
    { anchor: "overview", label: "Overview", Icon: LayoutDashboard },
    { anchor: "performance", label: "Performance", Icon: ChartNoAxesCombined },
    { anchor: "partners", label: "Partners", Icon: UsersRound },
  ];
  const metricLabel = tSite(
    view.metric === "referrals" ? "Referrals" : "Conversions",
  );
  return (
    <>
      <header className={`${frame.header} ${styles.brandBar}`}>
        <span className={styles.brandMark} aria-hidden="true">
          <ArrowUpRight size={20} />
        </span>
        <span className={styles.wordmark}>Northstar</span>
        <span className={styles.brandDivider} aria-hidden="true" />
        {workspaceControl}
        <span className={styles.sample}>{tSite("Demo data")}</span>
      </header>
      <div className={frame.layout}>
        <nav
          className={frame.navigation}
          aria-label={tSite("Partner dashboard navigation")}
          data-preview-sidebar-background={
            mode === "light" ? appearance.sidebarLight : appearance.sidebarDark
          }
        >
          <div className={frame.links}>
            {links.map(({ anchor, label, Icon }) => (
              <a
                key={anchor}
                className={styles.navLink}
                href={`#${id}-${anchor}`}
                aria-label={tSite(label)}
                title={tSite(label)}
              >
                <Icon size={15} aria-hidden="true" />
                <span className={frame.navigationLabel}>{tSite(label)}</span>
              </a>
            ))}
          </div>
        </nav>
        <div className={`${frame.main} ${styles.canvas}`}>
          <div id={`${id}-overview`} className={styles.titleRow}>
            <div>
              <h3>{tSite("Partner performance")}</h3>
              <p id={`${id}-description`}>
                {tSite("Traffic and commissions from your referral partners.")}
              </p>
            </div>
            <label className={frame.dashboardSelect}>
              <CalendarDays
                size={14}
                className={frame.selectIcon}
                aria-hidden="true"
              />
              <span className="sr-only">{tSite("Reporting period")}</span>
              <NativeSelect
                value={view.period}
                onChange={(e) =>
                  onChange({
                    ...view,
                    period:
                      e.target.value === "october" ? "october" : "november",
                  })
                }
              >
                <option value="november">{tSite("November 2026")}</option>
                <option value="october">{tSite("October 2026")}</option>
              </NativeSelect>
            </label>
          </div>
          <dl className={styles.metrics}>
            {totals.map(({ label, value, Icon }) => (
              <div key={label}>
                <dt>
                  <Icon size={15} aria-hidden="true" />
                  {tSite(label)}
                </dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <section
            id={`${id}-performance`}
            aria-labelledby={`${id}-performance-title`}
            className={styles.panel}
          >
            <div className={styles.panelHeader}>
              <h4 id={`${id}-performance-title`}>
                {tSite("Referral activity")}
              </h4>
              <fieldset className={styles.segment}>
                <legend className="sr-only">{tSite("Chart metric")}</legend>
                {(["referrals", "conversions"] as const).map((metric) => (
                  <label key={metric}>
                    <input
                      type="radio"
                      name={`${id}-metric`}
                      checked={view.metric === metric}
                      onChange={() => onChange({ ...view, metric })}
                    />
                    {tSite(
                      metric === "referrals" ? "Referrals" : "Conversions",
                    )}
                  </label>
                ))}
              </fieldset>
            </div>
            <div
              className={styles.chart}
              role="img"
              aria-label={tSite("{metric} by day range. {values}.", {
                metric: metricLabel,
                values: ticks
                  .map((tick, i) => `${tick}: ${series[i]}`)
                  .join(", "),
              })}
            >
              <div aria-hidden="true" className={styles.scale}>
                <span>{ceiling}</span>
                <span>{ceiling / 2}</span>
                <span>0</span>
              </div>
              <div aria-hidden="true" className={styles.plot}>
                <svg viewBox="0 0 100 100" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id={fillId} x1="0" x2="0" y1="0" y2="1">
                      <stop stopColor="var(--primary)" stopOpacity=".23" />
                      <stop
                        offset="1"
                        stopColor="var(--primary)"
                        stopOpacity=".025"
                      />
                    </linearGradient>
                  </defs>
                  <path
                    d={`${line} L 100 100 L 0 100 Z`}
                    fill={`url(#${fillId})`}
                  />
                  <path
                    d={line}
                    fill="none"
                    stroke="var(--primary)"
                    strokeWidth="2"
                    vectorEffect="non-scaling-stroke"
                    strokeLinejoin="round"
                  />
                </svg>
                {points.map(([x, y], i) => (
                  <span
                    key={i}
                    style={{ left: `${x}%`, top: `${y}%` }}
                    className={styles.dot}
                    title={String(series[i])}
                  />
                ))}
              </div>
              <div className={styles.ticks} aria-hidden="true">
                {ticks.map((tick, i) => (
                  <span key={tick} style={{ left: `${points[i][0]}%` }}>
                    {tick}
                  </span>
                ))}
              </div>
            </div>
          </section>
          <section
            className={styles.panel}
            id={`${id}-partners`}
            aria-labelledby={`${id}-partners-title`}
          >
            <div className={styles.panelHeader}>
              <h4 id={`${id}-partners-title`}>{tSite("Partner directory")}</h4>
              <span className={styles.count}>
                {tSite("{count} partners", { count: rows.length })}
              </span>
            </div>
            <div className={styles.directory}>
              <Table aria-labelledby={`${id}-partners-title`}>
                <TableHeader>
                  <TableRow>
                    <TableHead>{tSite("Partner")}</TableHead>
                    <TableHead aria-sort="descending">
                      {tSite("Referrals")}
                    </TableHead>
                    <TableHead>{tSite("Conversions")}</TableHead>
                    <TableHead>{tSite("Commission")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((row) => (
                    <TableRow key={row.name}>
                      <TableCell>
                        <div className={styles.partner}>
                          <span aria-hidden="true" className={styles.monogram}>
                            {row.name[0]}
                          </span>
                          <div>
                            <strong>{row.name}</strong>
                            <small>
                              {tSite(row.channel)}
                              <span className={styles.compactConversions}>
                                {" "}
                                ·{" "}
                                {tSite("{count} conversions", {
                                  count: row.sales,
                                })}
                              </span>
                            </small>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{numbers.format(row.visits)}</TableCell>
                      <TableCell>{row.sales}</TableCell>
                      <TableCell>{formattedMoney(row.commission)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
