import { highlight } from "fumadocs-core/highlight";

export function highlightTsx(source: string) {
  return highlight(source, {
    lang: "tsx",
    themes: {
      light: "github-light-high-contrast",
      dark: "github-dark-high-contrast",
    },
    defaultColor: false,
  });
}
