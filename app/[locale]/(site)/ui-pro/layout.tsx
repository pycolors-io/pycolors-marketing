import type { ReactNode } from "react";
import { ProjectsAccessProvider } from "@/components/ui-pro/projects-access";

export default function UiProLayout({ children }: { children: ReactNode }) {
  return <ProjectsAccessProvider>{children}</ProjectsAccessProvider>;
}
