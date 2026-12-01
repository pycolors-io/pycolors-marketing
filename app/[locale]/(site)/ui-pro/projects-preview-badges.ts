import presentation from "@/components/marketing/presentation.module.css";
import styles from "./ui-pro.module.css";

export const projectsPreviewBadges = [
  { label: "Pro", className: presentation.proBadge },
  { label: "Private preview", className: styles.previewStatus },
] as const;
