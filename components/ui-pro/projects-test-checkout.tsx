"use client";

import { BuyProductButton } from "@/components/pricing/buy-product-button";
import { useCheckoutAvailability } from "@/components/pricing/use-checkout-availability";
import { PROJECTS_SLUG } from "@/lib/products/projects-slug";

export function ProjectsTestCheckout({ label }: Readonly<{ label: string }>) {
  const { status } = useCheckoutAvailability(PROJECTS_SLUG);
  if (status !== "available") return null;

  return (
    <li>
      <BuyProductButton
        productSlug={PROJECTS_SLUG}
        label={label}
        fullWidth={false}
      />
    </li>
  );
}
