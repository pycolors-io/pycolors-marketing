"use client";

import { useId, useRef, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, Search } from "lucide-react";
import {
  Button,
  Input,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@pycolors/ui";
import { useCopy } from "@/lib/i18n/use-copy";
import { ATTENDANCE_LABELS, TEAM_MEMBERS } from "./ui-team-data";
import styles from "./ui-team-directory.module.css";

const PAGE_SIZE = 4;

function searchKey(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

export function UiTeamDirectory({
  selectedDay,
}: Readonly<{ selectedDay: number }>) {
  const tSite = useCopy();
  const headingId = useId();
  const searchInput = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(0);
  const needle = searchKey(query);
  const matches = TEAM_MEMBERS.filter((member) => {
    const text = [
      member.name,
      tSite(member.role),
      tSite(member.department),
    ].join(" ");
    return (
      (filter === "all" || member.attendance[selectedDay] === filter) &&
      searchKey(text).includes(needle)
    );
  });
  const pageCount = Math.ceil(matches.length / PAGE_SIZE);
  const currentPage = Math.max(0, Math.min(page, pageCount - 1));
  const start = currentPage * PAGE_SIZE;
  const visible = matches.slice(start, start + PAGE_SIZE);

  function clearFilters() {
    setQuery("");
    setFilter("all");
    setPage(0);
    searchInput.current?.focus();
  }

  return (
    <section className={styles.directory} aria-labelledby={headingId}>
      <header className={styles.header}>
        <h4 id={headingId}>{tSite("Team directory")}</h4>
        <div className={styles.controls}>
          <Input
            ref={searchInput}
            className={styles.search}
            type="search"
            size="sm"
            aria-label={tSite("Search team members")}
            placeholder={tSite("Search people…")}
            leftIcon={<Search size={15} aria-hidden="true" />}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(0);
            }}
          />
          <div className={styles.filter}>
            <select
              aria-label={tSite("Attendance status")}
              value={filter}
              onChange={(event) => {
                setFilter(event.target.value);
                setPage(0);
              }}
            >
              <option value="all">{tSite("All statuses")}</option>
              {Object.entries(ATTENDANCE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {tSite(label)}
                </option>
              ))}
            </select>
            <ChevronDown size={14} aria-hidden="true" />
          </div>
        </div>
      </header>
      <div className={styles.roster}>
        <Table aria-labelledby={headingId} className={styles.table}>
          <TableHeader>
            <TableRow>
              <TableHead>{tSite("Employee")}</TableHead>
              <TableHead className={styles.department}>
                {tSite("Department")}
              </TableHead>
              <TableHead>{tSite("Attendance")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((member) => {
              const status = member.attendance[selectedDay];
              return (
                <TableRow key={member.id}>
                  <TableCell>
                    <div className={styles.person}>
                      <span
                        className={styles.avatar}
                        data-team={member.department}
                        aria-hidden="true"
                      >
                        {member.name
                          .split(" ")
                          .map((word) => word[0])
                          .join("")}
                      </span>
                      <div>
                        <strong>{member.name}</strong>
                        <span className={styles.role}>
                          {tSite(member.role)}
                          <span className={styles.compactDepartment}>
                            {" "}
                            · {tSite(member.department)}
                          </span>
                        </span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className={styles.department}>
                    {tSite(member.department)}
                  </TableCell>
                  <TableCell>
                    <span className={styles.status} data-status={status}>
                      {tSite(ATTENDANCE_LABELS[status])}
                    </span>
                  </TableCell>
                </TableRow>
              );
            })}
            {!matches.length && (
              <TableRow>
                <TableCell colSpan={3}>
                  <div className={styles.empty}>
                    <p role="status">{tSite("No team members found")}</p>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={clearFilters}
                    >
                      {tSite("Clear filters")}
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      {matches.length > 0 && (
        <div className={styles.pager}>
          <span aria-live="polite" aria-atomic="true">
            {tSite("{first}–{last} of {total}", {
              first: start + 1,
              last: start + visible.length,
              total: matches.length,
            })}
          </span>
          <div>
            <Button
              type="button"
              size="icon-sm"
              variant="outline"
              aria-label={tSite("Previous page")}
              disabled={currentPage === 0}
              onClick={() => setPage(currentPage - 1)}
            >
              <ChevronLeft aria-hidden="true" />
            </Button>
            <Button
              type="button"
              size="icon-sm"
              variant="outline"
              aria-label={tSite("Next page")}
              disabled={currentPage + 1 >= pageCount}
              onClick={() => setPage(currentPage + 1)}
            >
              <ChevronRight aria-hidden="true" />
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
