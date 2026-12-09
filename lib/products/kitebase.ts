/**
 * Public facts about the free Kitebase template. Every marketing surface reads
 * from here so links and release state never drift between pages.
 */
export const KITEBASE = {
  name: "Kitebase",
  href: "/templates/kitebase",
  docsHref: "/docs/templates/kitebase",
  demoUrl: "https://kitebase.pycolors.io",
  repositoryUrl: "https://github.com/pycolors-io/kitebase-landing",
  /**
   * Flip to `true` once the standalone repository's default branch contains
   * the template source (the mirror sync pull request is merged). Until then,
   * pages link to the live demo and present the source as coming next.
   */
  sourcePublished: true as boolean,
  license: "MIT",
  captures: {
    landing: {
      light: "/templates/kitebase/landing-light.webp",
      dark: "/templates/kitebase/landing-dark.webp",
    },
    pricing: {
      light: "/templates/kitebase/pricing-light.webp",
      dark: "/templates/kitebase/pricing-dark.webp",
    },
    width: 1440,
    height: 960,
  },
} as const;
