import type { ReactNode } from "react";
import { Share } from "lucide-react";
import styles from "./product-device-frame.module.css";

type DeviceFrameProps = Readonly<{
  device: "laptop" | "browser" | "phone";
  /** Show the Safari window even outside the Signature composition. */
  appearance?: "safari";
  children: ReactNode;
  className?: string;
  label?: string;
  toolbarIcon?: ReactNode;
  /** A native capture can already include the camera cutout and status bar. */
  hasSystemBar?: boolean;
}>;

export function ProductDeviceFrame({
  device,
  appearance,
  children,
  className,
  label,
  toolbarIcon,
  hasSystemBar,
}: DeviceFrameProps) {
  return (
    <div
      data-product-device={device}
      data-browser-appearance={device === "browser" ? appearance : undefined}
      data-system-bar={hasSystemBar || undefined}
      className={[styles.frame, className].filter(Boolean).join(" ")}
    >
      <div className={styles.body} data-device-body="">
        {device === "browser" && (
          <div
            className={styles.toolbar}
            data-device-toolbar=""
            aria-hidden="true"
          >
            {toolbarIcon && <span data-device-icon="">{toolbarIcon}</span>}
            <span className={styles.lights} data-device-lights="" />
            <span className={styles.address} data-device-title="">
              {label}
            </span>
            {appearance === "safari" && <Share className={styles.share} />}
          </div>
        )}
        <div className={styles.screen} data-device-screen="">
          {children}
        </div>
      </div>
      {device === "laptop" && (
        <div className={styles.base} aria-hidden="true" />
      )}
    </div>
  );
}
