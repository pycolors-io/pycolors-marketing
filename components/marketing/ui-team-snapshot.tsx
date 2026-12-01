"use client";

import { useId } from "react";
import {
  Building2,
  CalendarDays,
  CalendarMinus,
  ChevronDown,
  Laptop,
  UsersRound,
} from "lucide-react";
import { useCopy } from "@/lib/i18n/use-copy";
import {
  ATTENDANCE_LABELS,
  TEAM_DAYS,
  TEAM_MEMBERS,
  type AttendanceStatus,
} from "./ui-team-data";
import styles from "./ui-team-snapshot.module.css";

const WORKDAYS_PER_WEEK = 5;
const dailyAttendance = TEAM_DAYS.map((isoDate, index) => {
  const counts: Record<AttendanceStatus, number> = {
    office: 0,
    remote: 0,
    leave: 0,
  };
  for (const member of TEAM_MEMBERS) counts[member.attendance[index]]++;
  return { date: new Date(`${isoDate}T12:00:00Z`), index, ...counts };
});

export function UiTeamSnapshot({
  selectedDay,
  onDayChange,
}: Readonly<{ selectedDay: number; onDayChange: (day: number) => void }>) {
  const t = useCopy();
  const id = useId();
  const selected = dailyAttendance[selectedDay];
  const week = Math.floor(selectedDay / WORKDAYS_PER_WEEK);
  const offset = week * WORKDAYS_PER_WEEK;
  const weekDays = dailyAttendance.slice(offset, offset + WORKDAYS_PER_WEEK);
  const rangeFormat = new Intl.DateTimeFormat(t.locale, {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
  const weekdayFormat = new Intl.DateTimeFormat(t.locale, {
    weekday: "short",
    timeZone: "UTC",
  });
  const fullDateFormat = new Intl.DateTimeFormat(t.locale, {
    dateStyle: "full",
    timeZone: "UTC",
  });
  const chartDateFormat = new Intl.DateTimeFormat(t.locale, {
    weekday: "short",
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
  const total = TEAM_MEMBERS.length;
  const metrics = [
    { label: "Employees", count: total, Icon: UsersRound },
    {
      label: ATTENDANCE_LABELS.office,
      count: selected.office,
      Icon: Building2,
    },
    { label: ATTENDANCE_LABELS.remote, count: selected.remote, Icon: Laptop },
    {
      label: ATTENDANCE_LABELS.leave,
      count: selected.leave,
      Icon: CalendarMinus,
    },
  ];

  return (
    <div className={styles.snapshot}>
      <div className={styles.summaryHeading}>
        <h3>{t("Team overview")}</h3>
        <time dateTime={TEAM_DAYS[selectedDay]}>
          {fullDateFormat.format(selected.date)}
        </time>
      </div>
      <dl className={styles.metrics}>
        {metrics.map(({ label, count, Icon }) => (
          <div className={styles.metric} key={label}>
            <dt>
              <Icon aria-hidden="true" size={16} />
              {t(label)}
            </dt>
            <dd>{count}</dd>
          </div>
        ))}
      </dl>
      <section className={styles.card} aria-labelledby={id}>
        <div className={styles.heading}>
          <h4 id={id}>{t("Team attendance")}</h4>
          <div className={styles.period}>
            <CalendarDays size={14} aria-hidden="true" />
            <select
              aria-label={t("Attendance week")}
              value={week}
              onChange={(event) =>
                onDayChange(
                  Number(event.target.value) * WORKDAYS_PER_WEEK +
                    (selectedDay % WORKDAYS_PER_WEEK),
                )
              }
            >
              {dailyAttendance
                .filter((day) => day.index % WORKDAYS_PER_WEEK === 0)
                .map((start) => (
                  <option
                    key={start.index}
                    value={start.index / WORKDAYS_PER_WEEK}
                  >
                    {/* ICU versions use different spaces around the range separator. */}
                    {rangeFormat
                      .formatRange(
                        start.date,
                        dailyAttendance[start.index + WORKDAYS_PER_WEEK - 1]
                          .date,
                      )
                      .replace(/\s+/gu, " ")}
                  </option>
                ))}
            </select>
            <ChevronDown size={13} aria-hidden="true" />
          </div>
        </div>
        <div className={styles.legend}>
          <span>
            <i className={styles.office} aria-hidden="true" />
            {t(ATTENDANCE_LABELS.office)}
          </span>
          <span>
            <i className={styles.remote} aria-hidden="true" />
            {t(ATTENDANCE_LABELS.remote)}
          </span>
        </div>
        <div className={styles.chart}>
          <div className={styles.axis} aria-hidden="true">
            {[total, total / 2, 0].map((tick) => (
              <span key={tick}>{tick}</span>
            ))}
          </div>
          <div className={styles.grid} aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <div className={styles.columns}>
            {weekDays.map((day) => {
              const label = t(
                "{date}. In the office, {office}. Remote, {remote}. On leave, {leave}.",
                {
                  date: chartDateFormat.format(day.date),
                  office: day.office,
                  remote: day.remote,
                  leave: day.leave,
                },
              );
              return (
                <button
                  type="button"
                  key={day.index}
                  className={styles.column}
                  aria-label={label}
                  title={label}
                  aria-pressed={selectedDay === day.index}
                  onClick={() => onDayChange(day.index)}
                >
                  <span className={styles.bar} aria-hidden="true">
                    <span
                      className={styles.remote}
                      style={{ height: `${(100 * day.remote) / total}%` }}
                    />
                    <span
                      className={styles.office}
                      style={{ height: `${(100 * day.office) / total}%` }}
                    />
                  </span>
                  <span className={styles.weekday} aria-hidden="true">
                    {weekdayFormat.format(day.date)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
