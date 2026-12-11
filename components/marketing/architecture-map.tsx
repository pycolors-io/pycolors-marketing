import type { LucideIcon } from "lucide-react";
import styles from "../starters/starter-technology-map.module.css";

export type ArchitectureNode = Readonly<{
  label: string;
  title: string;
  icon: LucideIcon;
  href?: string;
  accent?: string;
}>;

type ArchitectureMapProps = Readonly<{
  sources:
    readonly [ArchitectureNode] | readonly [ArchitectureNode, ArchitectureNode];
  hub: ArchitectureNode;
  outputs: readonly [ArchitectureNode, ArchitectureNode];
  labelledBy: string;
  className?: string;
  "data-shared-backend"?: true;
}>;

function MapNode({
  node,
  position,
}: {
  node: ArchitectureNode;
  position: "source" | "hub" | "output";
}) {
  const Element = node.href ? "a" : "div";
  const Icon = node.icon;

  return (
    <Element
      href={node.href}
      className={styles.node}
      data-map-node={position}
      data-mono-accent={node.accent}
    >
      <Icon size={16} aria-hidden="true" />
      <span>
        <span>{node.label}</span>
        <strong>{node.title}</strong>
      </span>
    </Element>
  );
}

export function ArchitectureMap({
  sources,
  hub,
  outputs,
  labelledBy,
  className,
  ...attributes
}: ArchitectureMapProps) {
  const hasLinks = [...sources, hub, ...outputs].some((node) => node.href);
  const Element = hasLinks ? "nav" : "div";

  return (
    <Element
      {...attributes}
      className={[styles.topology, className].filter(Boolean).join(" ")}
      data-map-sources={sources.length}
      role={hasLinks ? undefined : "group"}
      aria-labelledby={labelledBy}
    >
      {sources.map((node) => (
        <MapNode key={node.title} node={node} position="source" />
      ))}
      <span className={styles.inbound} aria-hidden="true" />
      <MapNode node={hub} position="hub" />
      <span className={styles.outbound} aria-hidden="true" />
      {outputs.map((node) => (
        <MapNode key={node.title} node={node} position="output" />
      ))}
    </Element>
  );
}
