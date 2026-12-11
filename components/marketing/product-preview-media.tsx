import { useCopy } from "@/lib/i18n/use-copy";
import Image from "next/image";
import { cn } from "@pycolors/ui";
import {
  PRODUCT_PREVIEW_MEDIA,
  type ProductPreviewId,
} from "@/lib/products/product-preview-media";

type ProductPreviewMediaProps = Readonly<{
  product: ProductPreviewId;
  alt?: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}>;

/**
 * Static images follow the site's Tailwind dark class, including manual
 * theme selection. Only one version is visibly presented at a time.
 */
export function ProductPreviewMedia({
  product,
  alt,
  className,
  sizes = "(min-width: 1280px) 520px, (min-width: 768px) 43vw, 95vw",
  priority = false,
}: ProductPreviewMediaProps) {
  const tSite = useCopy();

  const media = PRODUCT_PREVIEW_MEDIA[product];

  return (
    <div
      data-product-preview={product}
      role="img"
      aria-label={tSite(alt ?? media.alt)}
      className={cn(
        "relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-border-subtle bg-surface-muted",
        className,
      )}
    >
      <Image
        src={media.light}
        alt=""
        aria-hidden="true"
        fill
        quality={product === "starter-pro" ? 100 : 75}
        sizes={sizes}
        priority={priority}
        className="object-contain object-top dark:hidden"
      />
      <Image
        src={media.dark}
        alt=""
        aria-hidden="true"
        fill
        quality={product === "starter-pro" ? 100 : 75}
        sizes={sizes}
        className="hidden object-contain object-top dark:block"
      />
    </div>
  );
}
