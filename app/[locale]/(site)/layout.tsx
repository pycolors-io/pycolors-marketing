import { useCopy } from "@/lib/i18n/use-copy";
import { CatalogMeasurement } from "@/components/analytics/catalog-measurement";
import { catalogEntries } from "@/lib/blocks/discovery";
import { SiteHeader } from "@/components/layout/site-header";
import { MarketingMotion } from "@/components/marketing/marketing-motion";

import { Footer, FooterPromotion } from "@/components/footer";
import styles from "@/components/marketing/site-design.module.css";

const catalogIdentities = catalogEntries.map(
  ({ id, category, access, pack }) => ({ id, category, access, pack }),
);

export default function MarketingLayout({
  children,
}: {
  readonly children: React.ReactNode;
}) {
  const tSite = useCopy();

  return (
    <>
      <div
        data-marketing-design="editorial"
        className={`site-frame relative flex min-h-screen flex-col overflow-x-clip ${styles.frame}`}
      >
        <MarketingMotion />
        <CatalogMeasurement entries={catalogIdentities} />
        <SiteHeader />
        <div className="flex-1 bg-background text-foreground">
          {tSite(children)}
        </div>
        <FooterPromotion />
        <Footer />
      </div>
    </>
  );
}
