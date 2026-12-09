"use client";

import { BuyProductButton } from "@/components/pricing/buy-product-button";
import { useCheckoutAvailability } from "@/components/pricing/use-checkout-availability";
import {
  isLoopbackHostname,
  PROJECTS_SLUG,
} from "@/lib/products/projects-preview";

export function ProjectsCheckout({
  label,
  testLabel,
}: Readonly<{ label: string; testLabel: string }>) {
  const { status } = useCheckoutAvailability(PROJECTS_SLUG);
  if (status !== "available") return null;

  return (
    <li>
      <BuyProductButton
        productSlug={PROJECTS_SLUG}
        label={isLoopbackHostname(window.location.hostname) ? testLabel : label}
        fullWidth={false}
      />
    </li>
  );
}
