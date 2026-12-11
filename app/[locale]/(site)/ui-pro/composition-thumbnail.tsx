import Image from "next/image";
import {
  projectsScreenshot,
  type ProjectsComposition,
} from "@/lib/products/projects-catalog";
import styles from "./ui-pro.module.css";

export function CompositionThumbnail({
  entry,
  locale,
  alt,
}: {
  entry: ProjectsComposition;
  locale: string;
  alt: string;
}) {
  const image = entry.cardPreview ?? entry;
  const mobile = entry.cardPreview?.mobile;
  return (
    <span className={styles.thumbnail} data-category={entry.category}>
      <picture>
        {mobile && (
          <source
            media="(max-width: 39.99rem)"
            srcSet={projectsScreenshot(mobile.file, locale)}
            width={mobile.width}
            height={mobile.height}
          />
        )}
        <Image
          unoptimized
          src={projectsScreenshot(image.file, locale)}
          width={image.width}
          height={image.height}
          loading="lazy"
          alt={alt}
        />
      </picture>
    </span>
  );
}
