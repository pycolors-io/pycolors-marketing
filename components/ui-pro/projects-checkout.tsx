"use client";

import { BuyProductButton } from "@/components/pricing/buy-product-button";
import { useCopy } from "@/lib/i18n/use-copy";
import { PROJECTS_SLUG } from "@/lib/products/projects-slug";

export function ProjectsCheckout() {
  const t = useCopy();
  return (
    <BuyProductButton
      productSlug={PROJECTS_SLUG}
      label={t("Buy Projects")}
      unavailableText="Projects purchases are currently unavailable."
    />
  );
}
