import type { ReactNode } from "react";
import { PanelsTopLeft } from "lucide-react";
import { ProductDeviceFrame } from "./product-device-frame";
import styles from "./product-preview-window.module.css";

export function ProductPreviewWindow({
  label,
  children,
}: Readonly<{ label: string; children: ReactNode }>) {
  return (
    <ProductDeviceFrame
      device="browser"
      className={styles.frame}
      toolbarIcon={<PanelsTopLeft size={14} strokeWidth={1.5} />}
      label={label}
    >
      {children}
    </ProductDeviceFrame>
  );
}
