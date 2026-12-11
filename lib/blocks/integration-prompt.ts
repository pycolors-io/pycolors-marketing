import { BLOCKS_CATALOG, type BlockCatalogEntry } from "./catalog";
import { localizedHref, type SiteLocale } from "@/lib/i18n/routing";
import { SITE_URL } from "@/lib/seo/website";

type BlockInstructions = Readonly<{
  exports: string;
  en: string;
  fr: string;
}>;

// The catalogue owns the canonical Block identity and documentation URL.
const instructions: Partial<
  Record<BlockCatalogEntry["id"], BlockInstructions>
> = {
  "data/data-table": {
    exports: "DataTable, DataTableProps, DataTableColumn",
    en: 'Keep the complete source directory with its relative imports. The app owns rows, filters, sorting and pagination. Test a stable row identity, an empty result using emptyTitle, a loading state, a retryable state.status = "error" and keyboard controls for search, sorting and pagination.',
    fr: 'Conserve le dossier source complet et ses imports relatifs. L’application pilote les lignes, les filtres, le tri et la pagination. Teste un identifiant de ligne stable, un résultat vide avec emptyTitle, le chargement, une erreur récupérable avec state.status = "error" et les commandes de recherche, de tri et de pagination au clavier.',
  },
  "account/workspace-members": {
    exports:
      "WorkspaceMembersPanel, WorkspaceMember, WorkspaceMembersPanelProps",
    en: "Supply a unique panel id, stable member ids and app-owned actions. Test a populated list, an empty members array with emptyTitle, an app-owned error with retry and keyboard access to each action. Role and status values are display labels. Keep invitation handling and role enforcement in the app’s existing authorised service.",
    fr: "Fournis un id de panneau unique, des identifiants de membre stables et les actions de l’application. Teste une liste remplie, un tableau members vide avec emptyTitle, une erreur gérée par l’application avec réessai et l’accès clavier à chaque action. Les rôles et statuts servent à l’affichage. Laisse les invitations et les contrôles de rôle au service autorisé de l’application.",
  },
  "commerce/billing-overview": {
    exports: "BillingOverviewPanel, BillingOverviewPanelProps",
    en: "This Block imports React directly and uses Tailwind classes. The app supplies planLabel and planValue, any verified optional billing details and its own actions. Test populated details, missing optional values, and app-owned empty and error states with retry, and keyboard access to actions. In simulation, label billing data as fictional and keep payment actions inert.",
    fr: "Ce bloc importe React directement et utilise des classes Tailwind. L’application fournit planLabel et planValue, les détails de facturation facultatifs vérifiés et ses propres actions. Teste les détails présents, l’absence de valeurs facultatives, ainsi que les états vide et d’erreur gérés par l’application avec réessai et l’accès clavier aux actions. En simulation, indique que les données de facturation sont fictives et laisse les actions de paiement inactives.",
  },
};

export function createBlockIntegrationPrompt(
  blockId: BlockCatalogEntry["id"],
  locale: SiteLocale,
): string | null {
  const block = BLOCKS_CATALOG.find((entry) => entry.id === blockId);
  const recipe = instructions[blockId];
  if (!block || !recipe) return null;

  const guide = new URL(localizedHref(block.href, locale), SITE_URL).href;
  const context = new URL(
    localizedHref("/docs/registry/agent-context", locale),
    SITE_URL,
  ).href;

  const shared =
    locale === "fr"
      ? [
          `Intègre le bloc public PyColors \`${block.id}\` dans mon application et réponds en français.`,
          `Guide du bloc · ${guide}\nConventions Agent Context · ${context}`,
          "Inspecte le manifeste, le fichier de verrouillage, les versions installées de React, du framework, de TypeScript, de Tailwind et des packages PyColors, puis vérifie leurs exports et leurs types locaux. Conserve les versions compatibles et signale les écarts avant de proposer un changement.",
          `Réutilise une copie locale du bloc si elle existe. Sinon, prends la source publique complète du guide ou de son ZIP et importe ${recipe.exports} depuis le fichier local du bloc. Pour les primitives de l’application, utilise les exports publics de @pycolors/ui. Charge @pycolors/tokens/tokens.css une seule fois et conserve les tokens sémantiques, le thème clair/sombre et la configuration Tailwind existante.`,
          "Branche une API ou un service déjà disponible dans l’application après avoir vérifié son contrat. En l’absence de service, utilise des données fictives et indique quelles actions sont simulées, quels états sont locaux et quelle intégration reste à réaliser. Garde les secrets, les données privées et les sources Pro hors du prompt, des exemples et du code client.",
          recipe.fr,
          "Vérifie les libellés, le focus visible et le rendu sur écran étroit, en clair et sombre. Lance les vérifications de formatage, lint, types, tests et build du projet qui s’appliquent. Indique les fichiers modifiés, le résultat de la validation et les limites observées.",
        ]
      : [
          `Integrate the public PyColors \`${block.id}\` Block into my app and answer in English.`,
          `Block guide · ${guide}\nAgent Context conventions · ${context}`,
          "Inspect the manifest, lockfile, installed React, framework, TypeScript, Tailwind and PyColors package versions. Verify local exports and types. Keep compatible versions and flag any mismatch before proposing a change.",
          `Reuse a local copy of the Block when available. Otherwise, take the complete public source from the guide or its ZIP and import ${recipe.exports} from the local Block entry. Use public @pycolors/ui exports for app primitives. Load @pycolors/tokens/tokens.css once and preserve semantic tokens, light/dark theming and the app’s Tailwind setup.`,
          "Use an API or service that already exists in the app after checking its contract. If it is unavailable, use fictional data and describe which actions are simulated, which state is local and what integration is still needed. Keep secrets, private data and Pro source out of the prompt, examples and client code.",
          recipe.en,
          "Check labels, visible focus, narrow widths and light/dark themes. Run the project’s relevant formatting, lint, type, test and build checks. Report changed files, validation results and observed limits.",
        ];

  return shared.join("\n\n");
}
