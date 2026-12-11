import { ArrowRight, ArrowUp } from "lucide-react";
import type { ReactNode } from "react";
import { CopyableCommand } from "@/components/docs/copyable-command";
import { MarketingFaq } from "@/components/marketing/faq";
import { Link } from "@/lib/i18n/navigation";
import { useCopy } from "@/lib/i18n/use-copy";
import type { UiComponentSlug } from "@/lib/docs/ui-component-groups";
import styles from "./components.module.css";

const choices: ReadonlyArray<{
  task: string;
  advice: string;
  guides: [string, UiComponentSlug][];
}> = [
  {
    task: "Confirm an action or edit in context",
    advice:
      "Use Dialog for a short decision, such as confirming an archive. Use Sheet for filters or settings that belong alongside the list you are editing.",
    guides: [
      ["Dialog", "dialog"],
      ["Sheet", "sheet"],
    ],
  },
  {
    task: "Explain an error or acknowledge a save",
    advice:
      "Keep an Alert beside a form while an error needs attention. Show a Toast after a successful save so people can carry on with their task.",
    guides: [
      ["Alert", "alert"],
      ["Toast", "toast"],
    ],
  },
  {
    task: "Compare records or summarize one item",
    advice:
      "Use Table to line up the same fields across several records. Use Card for a single project’s summary and next action. Your application handles sorting and pagination.",
    guides: [
      ["Table", "table"],
      ["Card", "card"],
    ],
  },
];

const questions = [
  {
    question: "Can I use PyColors UI in a React app without Next.js?",
    answer:
      "Yes. The public package supports React and React DOM 18 or later. Use an ESM-compatible build with Tailwind CSS v4 and import the global stylesheet from your app’s entry point.",
    links: [
      { href: "/docs/ui/installation", label: "Installation requirements" },
    ],
  },
  {
    question: "How do the components follow my dark theme?",
    answer:
      "The components read semantic colors from the PyColors tokens. Have your theme switcher toggle the dark class on the document root. Override the light and dark token values to match your brand.",
    links: [{ href: "/docs/ui/theming", label: "Theming guide" }],
  },
  {
    question: "What should I check for keyboard and screen reader users?",
    answer:
      "Give inputs visible labels and dialogs a title. Open a dialog using the keyboard, close it with Escape and check that focus returns to its trigger. Keep field errors next to the input that needs correcting.",
    links: [
      { href: "/docs/ui/accessibility", label: "Accessibility checklist" },
    ],
  },
  {
    question: "When should I start with a Block?",
    answer:
      "Use a component when you need one control, such as a button or a password field. If you are building an entire sign-in form or an application shell, the Blocks catalog lets you preview those pieces already composed.",
    links: [{ href: "/blocks", label: "Explore Blocks" }],
  },
];

const tokenSetup = `@import "tailwindcss";
@import "@pycolors/tokens/tokens.css";

@source "../node_modules/@pycolors/ui/dist";`;

export function ComponentGuide({ emptyExample }: { emptyExample: ReactNode }) {
  const t = useCopy();

  return (
    <>
      <section className={styles.guide} aria-labelledby="component-guide">
        <div>
          <h2 id="component-guide" tabIndex={-1}>
            {t("Which component fits the task?")}
          </h2>
          <p>
            {t(
              "Consider what needs to stay in view, how long a message should last and how many records someone needs to compare.",
            )}
          </p>
          <a href="#component-catalog" className={styles.textLink}>
            <ArrowUp aria-hidden="true" /> {t("Back to previews")}
          </a>
        </div>
        <dl className={styles.decisions}>
          {choices.map(({ task, advice, guides }) => (
            <div key={task}>
              <dt>{t(task)}</dt>
              <dd>
                <p>{t(advice)}</p>
                <div className={styles.guideLinks}>
                  {guides.map(([name, slug]) => (
                    <Link
                      key={slug}
                      href={`/docs/ui/${slug}`}
                      className={styles.textLink}
                    >
                      {name}
                      <ArrowRight aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              </dd>
            </div>
          ))}
        </dl>
      </section>
      <section className={styles.installation} aria-labelledby="installation">
        <div>
          <h2 id="installation" tabIndex={-1}>
            {t("Install PyColors UI")}
          </h2>
          <p>
            {t(
              "Install both packages, load the styles, then import your first component from @pycolors/ui.",
            )}
          </p>
          <Link href="/docs/ui/installation" className={styles.textLink}>
            {t("Installation guide")} <ArrowRight aria-hidden="true" />
          </Link>
        </div>
        <CopyableCommand
          command="pnpm add @pycolors/ui @pycolors/tokens"
          className={styles.install}
        />
        <div className={styles.walkthrough}>
          <article>
            <h3>{t("Connect the stylesheet")}</h3>
            <p>
              {t(
                "This example uses an app directory at the project root. If your stylesheet lives elsewhere, adjust the source path so Tailwind can find the installed components.",
              )}
            </p>
            <figure className={styles.codeSample}>
              <figcaption>app/globals.css</figcaption>
              <pre>
                <code>{tokenSetup}</code>
              </pre>
            </figure>
          </article>
          <article>
            <h3>{t("Render an empty search result")}</h3>
            <p>
              {t(
                "Render this component when the search succeeds and returns no projects. Its message gives the reader a way to try again.",
              )}
            </p>
            <figure className={`marketing-code-example ${styles.codeSample}`}>
              <figcaption>NoResults.tsx</figcaption>
              {emptyExample}
            </figure>
          </article>
        </div>
      </section>
      <section
        id="faq"
        tabIndex={-1}
        className={styles.questions}
        aria-labelledby="component-questions"
      >
        <MarketingFaq
          title={t("Using PyColors UI in your app")}
          titleId="component-questions"
          items={questions}
        />
      </section>
    </>
  );
}
