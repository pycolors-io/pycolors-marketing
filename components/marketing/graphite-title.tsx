import type { ReactNode } from "react";

export type GraphiteTitleTone = "violet" | "blue" | "teal";

/** Decorate an editorially chosen phrase in the already-localized heading. */
export function GraphiteTitle({
  children,
  phrase,
  tone = "violet",
}: Readonly<{
  children: ReactNode;
  phrase?: string;
  tone?: GraphiteTitleTone;
}>) {
  if (typeof children !== "string") return children;
  const accent = phrase ?? children;
  const start = children.indexOf(accent);
  if (!accent || start === -1) return children;

  const rest = children.slice(start + accent.length);
  // Keep adjacent punctuation with its word, including in the accessible name.
  const end =
    start + accent.length + (rest.match(/^[.,!?…]+/)?.[0].length ?? 0);
  return (
    <>
      {children.slice(0, start)}
      <span data-graphite-mark={tone}>{children.slice(start, end)}</span>
      {children.slice(end)}
    </>
  );
}
