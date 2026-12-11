import { useCopy } from "@/lib/i18n/use-copy";
import { Link } from "@/lib/i18n/navigation";
import { ChevronRight } from "lucide-react";
import { cn } from "@pycolors/ui";
import styles from "@/components/seo/breadcrumb.module.css";

type DocsBreadcrumbItem = Readonly<{
  label: string;
  href?: string;
}>;

type DocsBreadcrumbProps = Readonly<{
  items: DocsBreadcrumbItem[];
  className?: string;
}>;

export function DocsBreadcrumb({ items, className }: DocsBreadcrumbProps) {
  const tSite = useCopy();

  if (items.length === 0) return null;

  return (
    <nav
      aria-label={tSite("Breadcrumb")}
      className={cn(styles.root, className)}
    >
      <ol className="flex min-w-0 items-center">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          const label = tSite(item.label);
          return (
            <li
              key={`${item.label}-${index}`}
              className="inline-flex items-center gap-1.5"
            >
              {index > 0 ? (
                <ChevronRight
                  className="size-3.5 shrink-0"
                  aria-hidden="true"
                />
              ) : null}
              {item.href && !isLast ? (
                <Link href={item.href} className="min-w-0" title={label}>
                  <span className="truncate">{label}</span>
                </Link>
              ) : (
                <span
                  aria-current={isLast ? "page" : undefined}
                  className="truncate"
                  title={label}
                >
                  {label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
