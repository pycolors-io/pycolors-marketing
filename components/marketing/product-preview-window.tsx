import type { ReactNode } from "react";
import { PanelsTopLeft } from "lucide-react";
import styles from "./product-preview-window.module.css";

export function ProductPreviewWindow({
  label,
  children,
}: Readonly<{ label: string; children: ReactNode }>) {
  return (
    <div className={styles.frame}>
      <div className={styles.chrome} aria-hidden="true">
        <PanelsTopLeft size={14} strokeWidth={1.5} />
        <span>{label}</span>
      </div>
      {children}
    </div>
  );
}
