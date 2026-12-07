"use client";

import {
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  ArrowUpRight,
  Check,
  CheckCheck,
  Activity,
  LayoutDashboard,
  ListChecks,
  MessagesSquare,
  RotateCcw,
  Settings2,
} from "lucide-react";
import type { ThemeMode, ThemeModeResult } from "@pycolors/color-engine";
import {
  Button,
  Checkbox,
  Input,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@pycolors/ui";
import { Link } from "@/lib/i18n/navigation";
import { useCopy } from "@/lib/i18n/use-copy";
import { createThemePreviewVariables } from "@/components/theme-builder/theme-preview-variables";
import { DEFAULT_THEME_FONT } from "@/components/theme-builder/theme-typography";
import { TEAM_DAYS } from "./ui-team-data";
import { UiTeamSnapshot } from "./ui-team-snapshot";
import { UiTeamDirectory } from "./ui-team-directory";
import styles from "./ui-workspace-preview.module.css";

const RAIL_QUERY = "(min-width: 64rem)";
const serverWide = () => false;
const isWide = () => window.matchMedia?.(RAIL_QUERY).matches ?? false;
function subscribeWide(notify: () => void) {
  const media = window.matchMedia?.(RAIL_QUERY);
  media?.addEventListener?.("change", notify);
  return () => media?.removeEventListener?.("change", notify);
}

const WORKSPACE_TABS = [
  { value: "overview", label: "Overview", Icon: LayoutDashboard },
  { value: "tasks", label: "Tasks", Icon: ListChecks },
  { value: "activity", label: "Activity", Icon: Activity },
  { value: "settings", label: "Settings", Icon: Settings2 },
] as const;

type Workspace = Readonly<{
  name: string;
  email: string;
  activity: boolean;
  summary: boolean;
}>;
const INITIAL_WORKSPACE: Workspace = {
  name: "Northstar Studio",
  email: "hello@example.com",
  activity: true,
  summary: false,
};

const RELEASE_TASKS = [
  "Review the interface",
  "Check keyboard navigation",
  "Approve release notes",
] as const;
type ReleaseTask = (typeof RELEASE_TASKS)[number];
const INITIAL_TASKS: readonly ReleaseTask[] = [RELEASE_TASKS[0]];

type ActivityEntry =
  { kind: "settings" } | { kind: "completed" | "reopened"; task: ReleaseTask };

const ACCENTS = [
  {
    id: "graphite",
    label: "Graphite",
    light: "#17181d",
    dark: "#ececf0",
    ink: "#17181d",
  },
  {
    id: "violet",
    label: "Violet",
    light: "#6b2fd4",
    dark: "#c4a7ff",
    ink: "#24123c",
  },
  {
    id: "blue",
    label: "Blue",
    light: "#2059bf",
    dark: "#a7c9ff",
    ink: "#102c57",
  },
] as const;

export function UiWorkspacePreview({
  theme,
  mode,
  modeControl,
  children,
}: Readonly<{
  theme: ThemeModeResult;
  mode: ThemeMode;
  modeControl: ReactNode;
  children: ReactNode;
}>) {
  const tSite = useCopy();
  const id = useId();
  const [accent, setAccent] = useState<(typeof ACCENTS)[number]>(ACCENTS[0]);
  const [draft, setDraft] = useState(INITIAL_WORKSPACE);
  const [saved, setSaved] = useState(INITIAL_WORKSPACE);
  const [tab, setTab] = useState("overview");
  const [selectedDay, setSelectedDay] = useState(TEAM_DAYS.length - 1);
  const wide = useSyncExternalStore(subscribeWide, isWide, serverWide);
  const [submitted, setSubmitted] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const [completedTasks, setCompletedTasks] = useState(INITIAL_TASKS);
  const [events, setEvents] = useState<(ActivityEntry & { id: number })[]>([]);
  function recordActivity(entry: ActivityEntry) {
    setEvents((previous) => [
      { ...entry, id: (previous[0]?.id ?? 0) + 1 },
      ...previous.slice(0, 3),
    ]);
  }
  const [feedback, setFeedback] = useState<"saved" | "reset" | null>(null);
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim());
  const nameValid = Boolean(draft.name.trim());
  const dirty = (Object.keys(draft) as (keyof Workspace)[]).some(
    (key) => draft[key] !== saved[key],
  );
  const style = {
    ...createThemePreviewVariables(theme),
    ...(accent.id !== "graphite"
      ? {
          "--primary": accent[mode],
          "--primary-foreground": mode === "light" ? "#ffffff" : accent.ink,
          "--ring": accent[mode],
        }
      : {}),
    fontFamily: DEFAULT_THEME_FONT.previewFamily,
    "--font-sans": DEFAULT_THEME_FONT.previewFamily,
    colorScheme: mode,
  } as CSSProperties;

  function reset() {
    setDraft(INITIAL_WORKSPACE);
    setSaved(INITIAL_WORKSPACE);
    setSubmitted(false);
    setCompletedTasks(INITIAL_TASKS);
    setEvents([]);
    setFeedback("reset");
  }

  return (
    <section
      aria-labelledby={`${id}-title`}
      data-theme-builder-components={mode}
      data-preview-accent={accent.id}
      className={styles.workspace}
      style={style}
    >
      <header className={styles.heading}>
        <div>
          <h2 id={`${id}-title`}>{tSite("Your theme in use")}</h2>
          <p className={styles.intro}>
            {tSite(
              "Explore team attendance, find a teammate, and try the dashboard in your colors.",
            )}
          </p>
        </div>
        <div className={styles.headingActions}>
          <a
            href="#conversation-primitives"
            className={styles.conversationLink}
          >
            <MessagesSquare aria-hidden="true" size={14} />
            {tSite("Try a conversation")}
          </a>
          <Link href="/tools/theme-builder" className={styles.customize}>
            <Settings2 aria-hidden="true" size={15} />
            {tSite("Customize colors")}
          </Link>
        </div>
      </header>
      <div className={styles.personalization}>
        <fieldset className={styles.accentPicker}>
          <legend className="sr-only">{tSite("Choose an accent")}</legend>
          <div role="radiogroup" aria-label={tSite("Preview accent")}>
            {ACCENTS.map((option) => (
              <label key={option.id} className={styles.accentOption}>
                <input
                  type="radio"
                  name={`${id}-accent`}
                  value={option.id}
                  checked={accent.id === option.id}
                  onChange={() => setAccent(option)}
                />
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: option[mode] }}
                />
                <span>{tSite(option.label)}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {modeControl}
      </div>
      <section aria-label={tSite("Workspace preview")} className={styles.board}>
        <Tabs
          value={tab}
          onValueChange={setTab}
          orientation={wide ? "vertical" : "horizontal"}
          className={styles.dashboardTabs}
        >
          <div className={styles.rail}>
            <div className={styles.identity}>
              <span aria-hidden="true" className={styles.avatar}>
                {saved.name.charAt(0).toUpperCase()}
              </span>
              <div>
                <p>{tSite("Sample team workspace")}</p>
                <h3>{saved.name}</h3>
              </div>
            </div>

            <TabsList
              aria-label={tSite("Component demo navigation")}
              className={styles.tabs}
            >
              {WORKSPACE_TABS.map(({ value, label, Icon }) => (
                <TabsTrigger key={value} value={value}>
                  <Icon aria-hidden="true" size={16} />
                  {tSite(label)}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
          <TabsContent
            value="overview"
            forceMount
            hidden={tab !== "overview"}
            className={styles.tabContent}
          >
            <UiTeamSnapshot
              selectedDay={selectedDay}
              onDayChange={setSelectedDay}
            />
            <UiTeamDirectory selectedDay={selectedDay} />
          </TabsContent>
          <TabsContent value="tasks" className={styles.tabContent}>
            <div className={styles.checklist}>
              <p className={styles.caption}>{tSite("Atlas release")}</p>
              <h3 id={`${id}-checklist`}>{tSite("Release checklist")}</h3>
              <div className={styles.progressRow}>
                <progress
                  max={RELEASE_TASKS.length}
                  value={completedTasks.length}
                  aria-labelledby={`${id}-checklist`}
                />
                <span>
                  {tSite("{done} of {total} complete", {
                    done: completedTasks.length,
                    total: RELEASE_TASKS.length,
                  })}
                </span>
              </div>
              <ul className={styles.tasks}>
                {RELEASE_TASKS.map((task, index) => {
                  const checked = completedTasks.includes(task);
                  const taskId = `${id}-task-${index}`;
                  return (
                    <li key={task}>
                      <label htmlFor={taskId} data-completed={checked}>
                        <Checkbox
                          id={taskId}
                          checked={checked}
                          onCheckedChange={(value) => {
                            const done = value === true;
                            setCompletedTasks((current) =>
                              done
                                ? [...current, task]
                                : current.filter((entry) => entry !== task),
                            );
                            recordActivity({
                              kind: done ? "completed" : "reopened",
                              task,
                            });
                          }}
                        />
                        {tSite(task)}
                      </label>
                    </li>
                  );
                })}
              </ul>
            </div>
          </TabsContent>
          <TabsContent value="activity" className={styles.tabContent}>
            <div className={styles.log}>
              <h3>{tSite("Workspace activity")}</h3>
              <ul className={styles.activity}>
                {events.map((event) => (
                  <li key={event.id}>
                    <span className={styles.eventMark} aria-hidden="true">
                      <CheckCheck size={16} />
                    </span>
                    <div>
                      <strong>
                        {event.kind === "settings"
                          ? tSite("Workspace settings updated.")
                          : tSite(
                              event.kind === "completed"
                                ? "Completed: {task}"
                                : "Reopened: {task}",
                              { task: tSite(event.task) },
                            )}
                      </strong>
                      <span>{tSite("You")}</span>
                    </div>
                  </li>
                ))}
                <li>
                  <span aria-hidden="true" className={styles.eventMark}>
                    MC
                  </span>
                  <div>
                    <strong>{tSite("Design review completed")}</strong>
                    <span>Mira Chen · Atlas</span>
                  </div>
                </li>
                <li>
                  <span aria-hidden="true" className={styles.eventMark}>
                    SL
                  </span>
                  <div>
                    <strong>{tSite("Theme tokens updated")}</strong>
                    <span>Sam Lee · Studio</span>
                  </div>
                </li>
              </ul>
            </div>
          </TabsContent>
          <TabsContent value="settings" className={styles.tabContent}>
            <form
              noValidate
              className={styles.settings}
              onSubmit={(event) => {
                event.preventDefault();
                setSubmitted(true);
                if (!nameValid || !emailValid) {
                  (!nameValid ? nameRef : emailRef).current?.focus();
                  return;
                }
                const next = {
                  ...draft,
                  name: draft.name.trim(),
                  email: draft.email.trim(),
                };
                setDraft(next);
                setSaved(next);
                recordActivity({ kind: "settings" });
                setFeedback("saved");
              }}
            >
              <div className={styles.cardHeading}>
                <div>
                  <Settings2 aria-hidden="true" />
                  <h3>{tSite("Workspace settings")}</h3>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={reset}
                  className={styles.reset}
                >
                  <RotateCcw aria-hidden="true" />
                  {tSite("Reset workspace")}
                </Button>
              </div>
              <div className={styles.fields}>
                <Input
                  ref={nameRef}
                  id={`${id}-name`}
                  label={tSite("Workspace display name")}
                  value={draft.name}
                  required
                  maxLength={64}
                  onChange={(event) => {
                    setDraft({ ...draft, name: event.target.value });
                    setFeedback(null);
                  }}
                  error={
                    submitted && !nameValid
                      ? tSite("Enter a workspace name.")
                      : undefined
                  }
                />
                <Input
                  ref={emailRef}
                  id={`${id}-email`}
                  type="email"
                  label={tSite("Contact email")}
                  value={draft.email}
                  required
                  maxLength={254}
                  onChange={(event) => {
                    setDraft({ ...draft, email: event.target.value });
                    setFeedback(null);
                  }}
                  error={
                    submitted && !emailValid
                      ? tSite("Enter a valid email address.")
                      : undefined
                  }
                  helperText={tSite("No email is sent from this demo.")}
                />
              </div>
              <fieldset className={styles.notifications}>
                <legend>{tSite("Notifications")}</legend>
                {(
                  [
                    [
                      "activity",
                      "Project activity",
                      "Updates when your team makes progress.",
                    ],
                    [
                      "summary",
                      "Weekly summary",
                      "A recap of tasks, milestones, and delivery.",
                    ],
                  ] as const
                ).map(([field, title, description]) => (
                  <label
                    key={field}
                    htmlFor={`${id}-${field}`}
                    className={styles.notification}
                  >
                    <span>
                      <span className={styles.notificationTitle}>
                        {tSite(title)}
                      </span>
                      <span className={styles.caption}>
                        {tSite(description)}
                      </span>
                    </span>
                    <Checkbox
                      id={`${id}-${field}`}
                      checked={draft[field]}
                      onCheckedChange={(checked) => {
                        setDraft({ ...draft, [field]: checked === true });
                        setFeedback(null);
                      }}
                    />
                  </label>
                ))}
              </fieldset>
              <div className={styles.saveRow}>
                <p role="status" className={styles.feedback}>
                  {feedback === "saved" && !dirty ? (
                    <>
                      <Check aria-hidden="true" />
                      {tSite("Demo settings saved in this preview.")}
                    </>
                  ) : feedback === "reset" ? (
                    tSite("Workspace reset to the sample values.")
                  ) : (
                    tSite("Changes stay in this preview.")
                  )}
                </p>
                <Button
                  type="submit"
                  disabled={!nameValid}
                  className={styles.save}
                >
                  {tSite("Save demo settings")}
                </Button>
              </div>
            </form>
            <section className={styles.summary}>
              <h3>{tSite("Saved preferences")}</h3>
              <dl className={styles.details}>
                <div>
                  <dt>{tSite("Contact email")}</dt>
                  <dd>{saved.email}</dd>
                </div>
                <div>
                  <dt>{tSite("Project activity")}</dt>
                  <dd>{tSite(saved.activity ? "Enabled" : "Disabled")}</dd>
                </div>
                <div>
                  <dt>{tSite("Weekly summary")}</dt>
                  <dd>{tSite(saved.summary ? "Enabled" : "Disabled")}</dd>
                </div>
              </dl>
            </section>
          </TabsContent>
        </Tabs>
      </section>
      <div className={styles.conversation}>{children}</div>
      <footer className={styles.footer}>
        <p>{tSite("Demo content · Built with public PyColors components.")}</p>
        <a href="https://ui.pycolors.io">
          {tSite("Open UI Explorer")}
          <ArrowUpRight aria-hidden="true" size={14} />
        </a>
      </footer>
    </section>
  );
}
