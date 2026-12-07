import { Database, KeyRound, Monitor, Server, Smartphone } from "lucide-react";
import {
  ArchitectureMap,
  type ArchitectureNode,
} from "@/components/marketing/architecture-map";
import { useCopy } from "@/lib/i18n/use-copy";

export function getStarterArchitectureLayers(fullstack: boolean) {
  return {
    web: {
      id: "web",
      label: "Web application",
      title: "Next.js + React",
      icon: Monitor,
      accent: "web",
    },
    native: {
      id: "native",
      label: "Native application",
      title: "React Native + Expo",
      icon: Smartphone,
      accent: "mobile",
    },
    backend: {
      id: "backend",
      label: fullstack ? "Shared backend" : "Included backend",
      title: "Next.js · oRPC",
      icon: Server,
      accent: fullstack ? "fullstack" : "mobile",
    },
  } as const;
}

export function StarterArchitectureMap({
  fullstack,
  labelledBy,
  className,
  linkToLayer = false,
}: Readonly<{
  fullstack: boolean;
  labelledBy: string;
  className?: string;
  linkToLayer?: boolean;
}>) {
  const t = useCopy();
  const layers = getStarterArchitectureLayers(fullstack);
  function node(layer: (typeof layers)[keyof typeof layers]): ArchitectureNode {
    return {
      ...layer,
      label: t(layer.label),
      href: linkToLayer ? `#technology-${layer.id}-title` : undefined,
    };
  }

  return (
    <ArchitectureMap
      labelledBy={labelledBy}
      className={className}
      data-shared-backend={fullstack || undefined}
      sources={
        fullstack
          ? [node(layers.web), node(layers.native)]
          : [node(layers.native)]
      }
      hub={node(layers.backend)}
      outputs={[
        { label: t("Authentication"), title: "Better Auth", icon: KeyRound },
        { label: t("Database"), title: "Prisma · PostgreSQL", icon: Database },
      ]}
    />
  );
}
