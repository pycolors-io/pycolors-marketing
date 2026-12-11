import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

import { useCopy } from "@/lib/i18n/use-copy";

const pages = [
  {
    capture: "ask-ai",
    path: "/#ask-ai",
    title: "AI conversation section",
    description:
      "A question, a cited answer and suggested follow-ups that show how your product works.",
  },
  {
    capture: "pricing-page",
    path: "/pricing",
    title: "Pricing page",
    description:
      "Monthly and yearly plans, a highlighted tier, a comparison table and billing questions.",
  },
  {
    capture: "blog",
    path: "/blog",
    title: "Blog and articles",
    description:
      "A featured article, categories and readable article pages with their own share images.",
  },
  {
    capture: "changelog",
    path: "/changelog",
    title: "Changelog",
    description:
      "A dated release timeline that shows buyers the product keeps moving.",
  },
] as const;

export function NaAiPageTour({ demoUrl }: Readonly<{ demoUrl: string }>) {
  const tSite = useCopy();

  return (
    <div className="mt-10">
      <h3 id="template-pages-title" className="text-base font-medium">
        {tSite("More than a single landing page.")}
      </h3>
      <p className="mt-2 max-w-2xl text-sm leading-7 text-muted-foreground">
        {tSite(
          "Every page below ships in the source. Open each one in the live demo.",
        )}
      </p>
      <ul
        aria-labelledby="template-pages-title"
        className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {pages.map((page) => (
          <li
            key={page.path}
            className="flex flex-col overflow-hidden rounded-[5px] border border-border-subtle bg-background"
          >
            <div className="relative aspect-[3/2] border-b border-border-subtle bg-muted">
              {(["light", "dark"] as const).map((mode) => (
                <Image
                  key={mode}
                  src={`/templates/na-ai/${page.capture}-${mode}.webp`}
                  alt={tSite("{value0} in the NA-AI Landing demo", {
                    value0: tSite(page.title),
                  })}
                  fill
                  sizes="(min-width: 80rem) 340px, (min-width: 40rem) 50vw, 100vw"
                  className={
                    mode === "light"
                      ? "object-cover object-top dark:hidden"
                      : "hidden object-cover object-top dark:block"
                  }
                />
              ))}
            </div>
            <div className="flex flex-1 flex-col p-5">
              <h4 className="text-sm font-medium">{tSite(page.title)}</h4>
              <p className="mt-2 flex-1 text-sm leading-6 text-muted-foreground">
                {tSite(page.description)}
              </p>
              <a
                href={`${demoUrl}${page.path}`}
                target="_blank"
                rel="noreferrer noopener"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {tSite("Open in the demo")}
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
                <span className="sr-only">
                  {" "}
                  {tSite("{value0} (opens in a new tab)", {
                    value0: tSite(page.title),
                  })}
                </span>
              </a>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
