import { ChangelogPageExample } from "@/components/docs/blocks/changelog-page-example";
import { AIChatExample } from "@/components/docs/blocks/ai-chat-example";
import {
  PasswordRecoveryExample,
  SignInExample,
  SignUpExample,
} from "@/components/docs/blocks/auth-examples";
import {
  AuditLogExample,
  BillingOverviewExample,
  InvoiceHistoryExample,
  PaymentMethodExample,
  ResponsiveSidebarExample,
  WorkspaceInvitationsExample,
} from "@/components/docs/blocks/canonical-examples";
import { DataTableQueryExample } from "@/components/docs/blocks/data-table-example";
import { StatsOverviewExample } from "@/components/docs/blocks/stats-overview-example";
import { OnboardingChecklistExample } from "@/components/docs/blocks/onboarding-checklist-example";
import { EmptyStatePanelExample } from "@/components/docs/blocks/empty-state-panel-example";
import { PricingPlansExample } from "@/components/docs/blocks/pricing-plans-example";
import { SettingsPanelExample } from "@/components/docs/blocks/settings-panel-example";
import { WorkspaceMembersExample } from "@/components/docs/blocks/workspace-members-example";

export function BlockCatalogPreview({
  blockId,
  headingLevel = 2,
}: Readonly<{ blockId: string; headingLevel?: 2 | 3 | 4 | 5 | 6 }>) {
  switch (blockId) {
    case "changelog-page":
      return <ChangelogPageExample headingLevel={headingLevel} />;
    case "ai-chat":
      return <AIChatExample />;
    case "responsive-sidebar":
      return <ResponsiveSidebarExample />;
    case "sign-in":
      return <SignInExample />;
    case "sign-up":
      return <SignUpExample />;
    case "password-recovery":
      return <PasswordRecoveryExample />;
    case "pricing-plans":
      return <PricingPlansExample />;
    case "billing-overview":
      return <BillingOverviewExample />;
    case "payment-method":
      return <PaymentMethodExample />;
    case "invoice-history":
      return <InvoiceHistoryExample />;
    case "settings-panel":
      return <SettingsPanelExample />;
    case "workspace-members":
      return <WorkspaceMembersExample />;
    case "workspace-invitations":
      return <WorkspaceInvitationsExample />;
    case "audit-log":
      return <AuditLogExample />;
    case "data-table":
      return <DataTableQueryExample />;
    case "stats-overview":
      return <StatsOverviewExample headingLevel={headingLevel} />;
    case "onboarding-checklist":
      return <OnboardingChecklistExample headingLevel={headingLevel} />;
    case "empty-state-panel":
      return <EmptyStatePanelExample />;
    default:
      return null;
  }
}
