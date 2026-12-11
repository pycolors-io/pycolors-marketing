import Image from "next/image";
import {
  ArrowRight,
  Check,
  KeyRound,
  Package,
  Table2,
  WifiOff,
  Workflow,
} from "lucide-react";
import styles from "./blog-editorial-cover.module.css";

function PaginationCover() {
  // The article filters the first three of 24 records, starting on page three.
  return (
    <div className={styles.pagination}>
      <div className={styles.file}>
        <Table2 />
        <code>table-page.mjs</code>
      </div>
      <div className={styles.recordSummary}>
        <div className={styles.count}>
          3<span>/24</span>
        </div>
        <div className={styles.records}>
          {Array.from({ length: 24 }, (_, index) => (
            <i key={index} data-match={index < 3 || undefined} />
          ))}
        </div>
      </div>
      <div className={styles.query}>
        <code>active: true</code>
        <span>
          <code>page</code> <s>3</s> <ArrowRight /> <b>1</b>
        </span>
      </div>
    </div>
  );
}

function PwaCover() {
  return (
    <div className={styles.pwa}>
      <div className={styles.offlineWindow}>
        <div className={styles.windowBar}>
          <WifiOff />
          <code>/offline</code>
        </div>
        <div className={styles.screen}>
          <Image
            src="/images/starters/pro/pwa-pycolors.png"
            alt=""
            fill
            sizes="(max-width: 480px) 240vw, 1080px"
          />
        </div>
      </div>
      <code className={styles.manifest}>
        <Check /> display: standalone
      </code>
    </div>
  );
}

function PublishingCover() {
  return (
    <div className={styles.publishing}>
      <div className={styles.pipeline}>
        <div className={styles.endpoint}>
          <span>
            <Workflow />
          </span>
          <code>GitHub Actions</code>
        </div>
        <div className={styles.identity}>
          <KeyRound />
          <code>OIDC</code>
        </div>
        <div className={styles.endpoint}>
          <span>
            <Package />
          </span>
          <code>npm</code>
        </div>
      </div>
      <code className={styles.permission}>id-token: write</code>
    </div>
  );
}

export function BlogEditorialCover({ slug }: { readonly slug: string }) {
  let artwork;
  switch (slug) {
    case "filtered-table-stale-pagination":
      artwork = <PaginationCover />;
      break;
    case "why-modern-saas-products-need-better-pwa-foundations":
      artwork = <PwaCover />;
      break;
    case "npm-trusted-publishing-github-actions-monorepo":
      artwork = <PublishingCover />;
      break;
    default:
      return null;
  }
  return (
    <div aria-hidden="true" className={styles.cover} data-blog-cover={slug}>
      {artwork}
    </div>
  );
}
