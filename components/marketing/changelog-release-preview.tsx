import { Layers3, Monitor, Smartphone } from "lucide-react";
import { useCopy } from "@/lib/i18n/use-copy";
import { SaasProductShowcase } from "./saas-product-showcase";
import styles from "./changelog-release-preview.module.css";

function StarterEditionPreview() {
  const t = useCopy();
  const editions = [
    {
      id: "web",
      name: t("Web"),
      icon: Monitor,
      clients: "Next.js + React",
      detail: t("Installable PWA"),
    },
    {
      id: "mobile",
      name: t("Mobile"),
      icon: Smartphone,
      clients: "React Native + Expo",
      detail: `${t("Included backend")} · oRPC`,
    },
    {
      id: "fullstack",
      name: t("Fullstack"),
      icon: Layers3,
      clients: `${t("Web")} + ${t("Mobile")}`,
      detail: `${t("Shared backend")} · oRPC`,
    },
  ];

  return (
    <figure
      className={styles.preview}
      aria-label={t("Starter Pro editions")}
      data-release-preview="v1.35.0"
    >
      <div className={styles.devices}>
        <SaasProductShowcase
          product="fullstack"
          showRearPhone={false}
          sizes="(max-width: 480px) 75vw, 260px"
        />
      </div>
      <figcaption className={styles.caption}>
        <dl>
          {editions.map(({ id, name, icon: Icon, clients, detail }) => (
            <div className={styles.edition} data-mono-accent={id} key={id}>
              <dt>
                <Icon size={16} aria-hidden="true" />
                {name}
              </dt>
              <dd>
                <span>{clients}</span>
                <small>{detail}</small>
              </dd>
            </div>
          ))}
        </dl>
      </figcaption>
    </figure>
  );
}

/** Match the published entry, even after a newer version becomes the lead. */
export function ChangelogReleasePreview({
  version,
}: {
  readonly version: string;
}) {
  return version === "v1.35.0" ? <StarterEditionPreview /> : null;
}
