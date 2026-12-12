import type { Metadata } from "next";
import { BlockNextStep } from "@/components/marketing/blocks/block-next-step";
import { BrandedDemoPreview } from "@/components/theme-builder/branded-demo-preview";
import { BLOCKS_CATALOG } from "@/lib/blocks/catalog";
import { readBlockSource } from "@/lib/blocks/source.server";
import { getCopy } from "@/lib/i18n/server-copy";
import { projectsDemoOrigin } from "@/lib/products/projects-preview";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getCopy();
  return {
    title: t("Brand preview"),
    referrer: "no-referrer",
    robots: { index: false, follow: false },
  };
}

export default function BrandedDemoPage() {
  const table = BLOCKS_CATALOG.find((block) => block.id === "data/data-table");
  if (!table) throw new Error("Missing free Data Table block");
  return (
    <BrandedDemoPreview
      demoOrigin={projectsDemoOrigin(
        process.env.UI_PRO_PROJECTS_PREVIEW_ORIGIN,
      )}
      source={readBlockSource(table)}
      nextStep={<BlockNextStep blockId={table.id} inDocs />}
    />
  );
}
