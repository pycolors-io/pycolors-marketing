import { MarketingSectionHeader } from "@/components/marketing/section-header";
import { MarketingSectionShell } from "@/components/marketing/section-shell";
import { useCopy } from "@/lib/i18n/use-copy";

const media = "/images/showcase/product-studio/projects-tour";

export function ProductStudioProjectsTour() {
  const tSite = useCopy();
  const steps = [
    {
      time: "0:00",
      text: tSite(
        "In the Web pilot, create Launch checklist in Product studio. The release notes and project name are fictional.",
      ),
    },
    {
      time: "0:12",
      text: tSite(
        "Move the project from Planned to Completed on the Web board. Reload the page and find it in Completed.",
      ),
    },
    {
      time: "0:36",
      text: tSite(
        "A teammate tries to save an edit after their workspace access is revoked. The server refuses the edit and the workspace disappears.",
      ),
    },
    {
      time: "0:48",
      text: tSite(
        "Sign in with the same owner account in the native Expo app. The shared API returns Launch checklist with the status Done. The project details and tasks are read-only in Expo.",
      ),
    },
    {
      time: "1:00",
      text: tSite(
        "With the right permissions, create another project in Expo and choose its initial status. Use the Web board to move an existing project to a different status.",
      ),
    },
  ];

  return (
    <MarketingSectionShell width="full" aria-labelledby="studio-projects-tour">
      <MarketingSectionHeader
        titleId="studio-projects-tour"
        title={tSite("The same project on Web and Expo")}
        description={tSite(
          "A 72-second sequence of local test captures with fictional data, from a Web Kanban change to the same project in the iOS Simulator.",
        )}
        align="left"
      />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <figure>
          <video
            className="aspect-video w-full rounded-md bg-black"
            controls
            playsInline
            preload="none"
            poster={`${media}/poster.webp`}
            aria-label={tSite("Web and native Expo project walkthrough")}
            aria-describedby="studio-projects-tour-caption"
          >
            <source src={`${media}/tour.mp4`} type="video/mp4" />
            <track
              kind="captions"
              src={`${media}/en.vtt`}
              srcLang="en"
              label="English"
              default={tSite.locale === "en"}
            />
            <track
              kind="captions"
              src={`${media}/fr.vtt`}
              srcLang="fr"
              label="Français"
              default={tSite.locale === "fr"}
            />
          </video>
          <figcaption
            id="studio-projects-tour-caption"
            className="mt-3 text-xs leading-6 text-muted-foreground"
          >
            {tSite(
              "Starter Pro Web 1.5.1 and Starter Pro Mobile 0.0.0 on Expo SDK 58. The local walkthrough uses an isolated PostgreSQL database and synthetic accounts.",
            )}
          </figcaption>
        </figure>
        <div>
          <h3 className="text-base font-semibold">
            {tSite("Walkthrough transcript")}
          </h3>
          <ol className="mt-3 space-y-3 text-sm leading-6">
            {steps.map(({ time, text }) => (
              <li key={time} className="grid grid-cols-[2.5rem_1fr] gap-3">
                <span className="font-mono text-xs leading-6 text-muted-foreground">
                  {time}
                </span>
                <span>{text}</span>
              </li>
            ))}
          </ol>
          <p className="mt-5 text-sm leading-6 text-muted-foreground">
            {tSite(
              "The board is an internal Projects and Starter Pro Web integration prototype. The adapter is unavailable in buyer archives. The Projects pack has no native components. Using the pack in a Starter Pro Web or Fullstack application requires both licences.",
            )}
          </p>
        </div>
      </div>
    </MarketingSectionShell>
  );
}
