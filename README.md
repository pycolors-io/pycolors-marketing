![license](https://img.shields.io/github/license/pycolors-io/pycolors-marketing)

# pycolors-marketing

Official marketing website for **PyColors**.

Build your SaaS. Launch sooner.

Components and starters for React and Next.js, built on one shared design system.

👉 https://pycolors.io

Built with **Next.js + Fumadocs**, this site is the public entry point
for the PyColors ecosystem: documentation, starters, roadmap, and
product updates.

---

## ⚠️ Read-only mirror

This repository is automatically synced from the **PyColors monorepo**.\
**Source of truth:**\
https://github.com/pycolors-io/pycolors/tree/main/apps/marketing

You can safely open **Issues and Discussions in this repository**.\
Changes are synced automatically from the monorepo.

---

## Purpose

The marketing site is the **public entry point** of the PyColors
ecosystem:

- Discover the design system and philosophy
- Read documentation and guides
- Explore starters and templates
- Follow the public roadmap and weekly releases
- Learn how to build SaaS products faster

---

## Tech stack

- Next.js (App Router)
- Fumadocs
- Tailwind CSS
- Turborepo (source monorepo)
- Vercel deployment

---

## Secondary marketing pages

Products, Resources and the secondary company pages use the opt-in
`hero-surface.module.css` atmosphere: one subtle violet/blue wash spans each
complete intro, with neutral stops in Monochrome and no decorative layer in
forced colors. `MarketingHeroBand` applies it automatically; custom intros add
its `surface` class and `data-hero-surface="diffuse"` to their full-width wrapper.
Keep content panels transparent and preserve each illustration's own colors.

Product captures remain straight, with one window frame and no nested padding.
Match their intrinsic aspect ratio so the image fills the preview without losing
content. Decorative phones and objects retain their original drawn perspective.

The homepage, shared `PageHero`, product-media defaults and global design tokens
remain independent. The Home uses `composition="original"`; it does not opt into
the secondary-page atmosphere. Check its source dependencies and compare the
same viewport, palette, theme and motion state before changing shared styles.

## Global navigation

Marketing and Docs share a 60px header that grows to 64px at the desktop
navigation breakpoint (64rem).
The bar, desktop panel content, Marketing content and Docs shell share the root
90rem (1440px) maximum frame, with 32px desktop gutters. Panel backgrounds span
the viewport. Docs keep their article reading width separate from this frame.
Desktop panels meet the bottom of the bar and use text columns, with Starter Pro
as the primary product group and quieter supporting links. Keep native links,
descriptions, prices, keyboard dismissal and the existing hover intent. Mobile
navigation uses the accessible sheet with 44px touch targets. Reduced motion
removes decorative transitions.

Docs use the same global logo and actions as Marketing. Search and the assistant
belong to the documentation sidebar; on small screens, search shares the existing
44px Documentation row. The PyColors resource column provides Open source, About,
Contact and GitHub. The Templates catalogue appears once under Other starting
points, alongside Starter Free and NA-AI.

The shared Marketing/Docs footer follows the active mode in Graphite and
PyColors. Monochrome keeps a dark footer in both modes.
Local roles keep text, controls and the footer language popup readable without
changing page preferences. The separate gradient invitation retains its colors;
forced colors uses the system canvas. Native directory groups remain open in
server-rendered markup; below 48rem they progressively collapse after hydration
and can be opened individually. All links remain available without JavaScript.

## Starter demo entry points

`/demo` is the marketing discovery page for Web demos and the Mobile source. The
global header, mobile navigation and footer link to it. Starter Free keeps its existing
`https://starter-demo.pycolors.io/` deployment; its screens use mock data and
client-side interactions.

Marketing links to the public Pro demo at
`https://pro-demo.pycolors.io/demo`. `/demo` leads with an actual Pro workspace
capture and a tracked action to try it. The capture keeps its full aspect ratio,
without browser chrome or a colored panel; a diffuse gradient spans the entire
hero and becomes neutral in Monochrome. Three direct journeys cover Dashboard,
Members and the Free → Pro plan preview; the source action leads to the existing
Pro licence offer. Page anchors provide access to Pro, Mobile, Free and NA-AI.
Free and NA-AI retain their separate frontend demos. Captures follow the site's
light/dark mode and retain their colors in all palettes.

The Mobile entry describes the canonical source licence and links to its product
page and setup guide. Its schematic phones are labelled as a concept illustration.
No public native demo or installation link is configured; the responsive Pro Web
demo must not be presented as a native iOS/Android demo.

The Pro workspace captures use fictitious data. They illustrate the product
interface and do not represent a customer account or a completed payment.

Override `NEXT_PUBLIC_STARTER_PRO_DEMO_URL` **at build time** to use another
verified isolated deployment. Missing or empty values use the public PyColors
demo; invalid non-empty values hide outbound demo links and offer the clearly
separate product tour. The Starter Free app retains its own opt-in configuration.
The Marketing build does not need database credentials, auth or cleanup secrets.

The public demo is an evaluation environment with sample data. Operational
configuration and deployment instructions remain in the private maintainer
documentation.

## Homepage product preview

The interactive workspace follows the hero with a compact “Built with PyColors UI”
heading and a single preview frame. Product and documentation actions sit below
the demo alongside its local-only data notice. Table, board, filtering and project
review interactions remain available; this preview does not connect to a backend
or demonstrate production readiness.

Below the desktop breakpoint, project details start collapsed to keep the product
entry points within easier reach. The labelled disclosure toggles the panel;
selecting a project also opens its details. Desktop keeps the detail panel visible.
The homepage uses the active palette for primary actions and a tighter mobile
spacing scale while preserving touch targets and keyboard access.

The foundation composition progresses from components to reusable blocks and an
application as visitors scroll. This enhancement runs only on desktop when the
complete preview fits below the header. Its three labelled buttons remain
available and take priority while focused. Smaller screens, short viewports and
reduced-motion preferences retain manual selection without an extended scroll
track. The original hero keeps its separate gradient and geometric composition.

---

## Starter Pro Mobile and Fullstack presentation

Both product pages use centered compositions and editorial product panels. Mobile
presents the native app and included backend; Fullstack combines a Web browser,
native application and shared API, with a wide Web panel and paired Mobile/backend
panels on desktop. Device scenes are decorative concept illustrations, not
application captures. Their optional scroll-linked entrance uses transforms and
opacity, with a static reduced-motion fallback. Product scope, checkout, source
guides and native-validation requirements remain explicit.

The technology cards pair decorative source-layer diagrams with their architecture
links. The ZIP panel pairs an illustrated archive with the delivered file list;
three connected steps explain configuration and native validation. The decorative
source layers assemble on entry when scroll timelines are supported, with a static
reduced-motion fallback. Alternative licences use large concept illustrations and
a single card link per product. Hover movement is limited to fine pointers with
no reduced-motion preference. Images and decorative source illustrations keep
their colours in all palettes and themes; surrounding panels follow the site
palette. Forced colors uses the system accessibility colors.

The Web product page at `/starters/pro` shares this editorial hierarchy while
retaining its real Dashboard captures, product tour, preview carousel and
scroll-driven foundation cards. Its page-scoped editorial module controls the
hero, purchase, delivery, setup and documentation panels. Implementation-service
cards share their scoped styling with the pricing page.

Pricing uses the same typography, compact actions and scoped service-card styles.
Web, Mobile and Fullstack keep their catalogue prices, checkout SKUs and feature
boundaries; coloured plan surfaces remain neutral in Monochrome while the concept
illustrations and real product captures keep their colours.
Comparisons and media previews use coordinated panel colours. Comparison tables
keep opaque, fixed feature columns on larger screens and native horizontal
keyboard scrolling. On phones the complete table scrolls so each cell remains
readable. Screen captures retain their full-size links and separate captions.
Pricing uses one coordinated colour per panel. Comparison and preview surfaces
follow the appearance: light surfaces in light mode and deep neutral or tinted
surfaces in dark mode. Small inclusion checks stay green on white in all
palettes; forced colours uses system colours.

The Resources pages (Demos, Guides, Services, Blog, Product releases, Changelog and
Roadmap) share `components/marketing/resource-editorial.module.css`. Its scoped
hero, heading and panel classes coordinate typography, compact actions and solid
panel colours. Dark appearance keeps reading panels and invitations dark in all
palettes. Images and decorative artwork retain their original colours. Articles
keep their reading width, while native tables of contents, archives, filters and
disclosures retain their navigation behaviour.

## Brand icons

The global header shows the compact `Pycolors` wordmark alone in local Plus
Jakarta Sans, with a fixed family, weight and spacing independent of application
font preferences. Its link has the accessible name `PyColors` and a 44px-tall
target. The footer shows the same wordmark alone. Favicons and mobile icons use a compact geometric P
in white on violet (`#6A30D4`), independently of the selected site palette.
Regenerate the marketing
SVG, PNG, ICO and matching Explorer assets from `lib/brand-identity.ts` with:

```bash
node apps/marketing/scripts/generate-brand-icons.mjs
```

Run from the monorepo root after installing dependencies. The script uses Next.js's
installed Sharp renderer. The separate maskable icon keeps the complete symbol
inside the central safe zone; Apple and mobile icons use an opaque square canvas
so the operating system can apply its own mask. When replacing assets, update the
version query in `components/layout/root-document.tsx` and
`public/manifest.webmanifest` to refresh caches.
These assets do not change the published UI package API or require a Changeset.

---

## Search metadata

The homepage and site defaults share their title and description in
`lib/seo/website.ts`. Each documentation page declares its own canonical URL and
Open Graph/Twitter preview through `lib/seo/docs.ts`; it must not inherit `/docs`
as the canonical URL for every article. Blog titles use an absolute title to avoid
appending the site name twice.

The sitemap includes public discovery pages, blog posts, taxonomy and documentation.
Only known, valid editorial dates are used for `lastModified`; static pages and
undated content omit it instead of claiming an update on every build. Google
ignores `priority` and `changeFrequency`; these remain optional hints for other
consumers. `robots.txt` allows crawling and points to the sitemap. Transactional
pages retain their existing `noindex` metadata and stay outside the sitemap.
Website structured data describes the real site and organization, without
advertising an unavailable `/search` page.

After deployment, validate canonical URLs and sitemap coverage in Search Console.
These code changes do not submit URLs, guarantee indexing or claim ranking gains.

---

## Navigation and appearance

The header groups navigation into Products, Pricing, Docs and Resources. The
global header, panel contents, Marketing content, footer and Docs shell align to
the same root 1440px frame and responsive outer gutters. Normal Docs articles
retain their separate 52rem page cap; full examples can use the central column.
Products presents Starter Pro, interface tools and other starting points in three
columns, with Templates appearing once and Compare Starters below. Resources
separates discovery, product updates and the PyColors company/source links.
Mobile navigation also retains UI examples and Pricing as direct links.
Documentation uses the same global logo, destinations and actions as Marketing.
Article navigation, search and the assistant stay in the Fumadocs sidebar,
including its dated New badges. On small screens, the separate **Documentation**
row opens that sidebar and provides search; the global menu stays focused on
products and resources.
On devices with a mouse, the Products and Resources desktop menus share
the same interaction: they open after a 50 ms hover, reveal over 200 ms, and close
200 ms after the pointer leaves. Entering the panel cancels that dismissal; focused
panel controls remain available to keyboard users. Click and keyboard activation
also work, and only one panel can be open at a time. Escape dismisses the panel,
returning focus to the trigger only when focus was inside the menu. Hover never
moves focus. Opening motion respects reduced-motion preferences. Touch navigation
uses taps, and mobile navigation exposes the same destinations in a scrollable sheet.

Graphite is the default palette across Marketing and the shared Docs shell.
In light mode it uses a cool grey canvas, white cards, graphite text and deep
violet primary actions with white labels. Dark mode uses a near-black canvas,
neutral charcoal cards, subtly darker editorial panels and lavender primary
actions with dark text. Selected
controls use a violet tint in both modes. Monochrome dark uses a white
panel for the Starter Pro licence comparison on the pricing page. The home
keeps its gradient and Fibonacci shapes. Product
screenshots retain their own colors.

In Graphite, a fine grid fades behind marketing introductions. UI Pro and Blocks
use violet title highlights, Starters use blue, and Templates and Guides use
teal. In Graphite light, the first preview, form or content panel overlaps the
dark introduction. Both the Home dashboard and the UI Pro Kanban use the
visitor’s selected mode. The Docs home and article introductions share the reading
canvas and show the grid and title highlight only in Graphite dark. Print and
forced colors use the normal reading layout.

The header and footer offer the same three palettes and the same Light, Dark
and System controls. The saved mode applies across palette changes and reloads.
System is the initial preference and follows changes to the device’s appearance.
A running Projects demo follows the effective site appearance and keeps its
edits. Its toolbar also lets the visitor change the demo’s appearance.

A selection is saved in `pycolors:site-palette:v1` and follows navigation
and reloads. When there is no valid site-wide selection, the earlier UI Pro
preference is used. The former `slate` value maps to Graphite. If storage is
unavailable, the choice lasts for the current document. Product screenshots
keep their colors, and Theme Builder previews and exports use their own settings.

---

## Local development

In the monorepo, start the marketing site and its interactive Projects demo together:

```bash
pnpm exec turbo run dev --filter=pycolors-marketing --filter=@pycolors/ui-pro
```

The root `pnpm dev` command also starts both. If the site is already running with
`pnpm --filter pycolors-marketing dev`, start `pnpm --filter @pycolors/ui-pro dev`
in a second terminal. The preview serves the compiled demo on
`http://127.0.0.1:4194`. Restart that task after editing the demo to rebuild its assets.

For a production build, set `UI_PRO_PROJECTS_PREVIEW_ORIGIN` to a separate HTTPS
origin serving the compiled demo's `index.html` and assets. Keep TypeScript,
source maps and licensed archives outside that directory. Loopback previews
work only from a local marketing page. A production build without a configured
origin uses the preview fallback.

On `/ui-pro`, the Projects workspace opens on the Kanban board. Its localized
poster appears in the initial HTML while the separate demo connects. The page
replaces the poster when that frame confirms it is ready. Composition previews
further down the page load as visitors approach them. Each Projects entry in
the catalogue links to its own localized demo and integration details.

For the standalone marketing mirror:

```bash
pnpm install
pnpm dev
```

The site will be available at: http://localhost:3000

---

## Contributing

We welcome issues, ideas, and discussions.

If you'd like to contribute code, please open a discussion first so we
can coordinate changes with the monorepo.

---

## Release & deployment

This repository is a **distribution mirror**.

- Updates arrive via automated sync PRs from the monorepo
- Production deployment is handled by **Vercel**
- Releases follow the monorepo CI/CD pipeline

---

## License

MIT

---

## Links

Website → https://pycolors.io \
Docs → https://pycolors.io/docs \
UI → https://github.com/pycolors-io/pycolors-ui \
Tokens → https://github.com/pycolors-io/pycolors-tokens

## English and French site

Marketing, documentation and blog articles share the same component layouts in
English and French. English URLs remain stable; French URLs use `/fr`.
Commercial aliases include `/fr/tarifs` and `/fr/demande-de-devis`; legal aliases
are `/fr/licence`, `/fr/conditions` and `/fr/confidentialite`.

`lib/i18n/routing.ts` defines routing and localized links. Use its `Link` and
navigation helpers instead of assembling locale prefixes. The shared language
menu is available in the header and both footers, with keyboard navigation and
the active language indicated. Native locale links keep the current page, query
and anchor; the footer's smooth-scroll handler leaves them untouched. There is no browser/IP redirect or
language cookie: links select the language explicitly.

Every public page has a self canonical, reciprocal `en`/`fr` alternates and an
English `x-default`. The sitemap lists both versions. Checkout and purchase-access
pages retain their noindex rules and API contracts. Product prices, identifiers,
commands and code examples remain unchanged by translation.

The shared document initializes appearance through `public/site-appearance.js`
before the first paint, including localized 404s. Keep its `theme` storage key,
class-based light/dark modes and palette key aligned with `RootProvider`.
The provider retains theme state and system-preference updates; its inline
bootstrap is inert so client remounts do not render executable scripts.

### Updating copy

- Server and client components share `useCopy`; async components use `getCopy`.
  Translate presentation text at its render boundary. Keep identifiers, customer
  data and code out of this API.
- Translate server-owned labels before passing them into interactive client
  components, as in `Breadcrumb` and the guide table of contents. The client
  catalogue contains the client import graph, not arbitrary strings passed by
  Server Components. Preserve IDs, values and callback arguments when translating
  the presentation models of local examples.
- `messages/en.json` records normalized English source copy; `messages/fr.json`
  contains the corresponding French copy. Keys come from `messageKey` in
  `lib/i18n/copy-core.ts`. Preserve `{value0}` placeholders exactly and pass their
  values separately. Messages are plain text, never HTML.
- Keep English MDX files and add French siblings as `name.fr.mdx`. Fumadocs owns
  localized navigation and search, without an English content fallback. Preserve
  code fences, imports, identifiers and component structure. Explicit `[#id]`
  headings keep existing deep links valid across languages. Navigation metadata
  uses `meta.fr.json` with the same page order and icons.
- Review translations in context, especially commercial and legal copy. A
  translation must not change the offer, rights, prices or provider behavior.
- Run `pnpm --filter pycolors-marketing i18n:client` after changing a client
  component's copy or imports. It derives the serialized client message subset;
  the complete catalogue stays on the server. English client components use
  their existing source strings without serializing the English catalogue.

Run Marketing lint, types, tests and a production build. `i18n:check` is included
in the existing test command and rejects missing messages, changed placeholders
and a stale client catalogue. It also checks field hints and requires placeholders
for interpolated copy. Regression tests cover shared layouts, translated FAQ
search, MDX/code preservation, documentation tabs, locale links and the root palette script.
Check desktop/mobile rendering and the browser console before public delivery.

The Next.js `skipProxyUrlNormalize` flag preserves the incoming URL for locale
rewrites. Without it, Next.js 16 loopback normalization can turn an internal
English rewrite into a second HTTP request and a redirect back to the same public
URL under `next start`. The public-demo browser suite checks production EN/FR
responses, canonical aliases with queries and client navigation. The default
English URL remains unprefixed; no locale detection or redirect rule is removed.

## Custom project services

`/services` and `/fr/services` describe custom software engagements, possible
use cases, deliverables and the delivery process. Examples of future adaptations
are scoped possibilities; Product studio remains a clearly identified PyColors
reference implementation. Existing Starter Pro setup/adaptation prices stay in
`lib/products/starter-pro-services.ts`.

`lib/products/project-services.ts` adds the `custom-product` enquiry option,
quoted after scoping, without adding a fixed-price product to checkout. Its CTA
preselects the same stable service ID in the quote form. A custom product is
quoted after its scope is agreed; it is separate from fixed-price purchases.

The service use cases focus on client portals, internal tools, document
automation and custom SaaS applications. Sport is one possible sector alongside
agencies, service firms and training teams. Websites and template adaptations
can complement a scoped product.

The Services introduction uses a real Product studio capture, explicitly labelled
as a PyColors reference with fictional data. Direct collaboration, written scope
and handover terms explain the engagement. Component, Starter Pro and reference
links provide inspectable examples; process steps identify concrete outputs.
There are no customer claims, promised delivery times or competitor comparisons.
Custom development remains scoped separately from the two Starter Pro engagements.
Services copy names PyColors and addresses the visitor directly, without a plural
agency voice, to reflect an independent practice accurately.

### Proposal preview and editable document

`/request-a-quote/template` and `/fr/demande-de-devis/modele` now display the
proposal as a web page. These URLs previously downloaded Markdown; their links
now open the preview. The page provides a Word download (`/word` under either
localized URL) and native browser printing / Save as PDF. Pages and downloads
remain `noindex`. They are blank templates, not accepted customer proposals.

The primary commercial action is “Describe your project”. The proposal preview
is a secondary explanation of what PyColors prepares after reviewing the brief;
visitors do not need to complete a proposal themselves. Word and print actions
remain secondary tools inside the document header. Printing retains the blank
template notice; the Word content is unchanged.

`lib/quotes/proposal-template.ts` remains the single content source for both
languages. A restricted parser feeds the preview and a native OOXML generator
using the existing `fflate` dependency. Word text, headings, lists and tables
are editable; there are no macros, uploaded assets or external document services.
Downloads use fixed ZIP timestamps and cannot contain request-provided content.

The proposal includes custom software alongside the two existing engagements.
Scope, licence requirements, third-party costs and any follow-up are agreed in
the written proposal. Regenerate both Word downloads and visually inspect all
pages in a Word-compatible renderer when changing their content or layout.
