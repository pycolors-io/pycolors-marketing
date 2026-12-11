"use client";

import { useState } from "react";
import { SiteButton as Button } from "@/components/site-button";
import { useCopy } from "@/lib/i18n/use-copy";
import { ProjectsBuyer } from "./projects-buyer";
import { stageProjectsClaim } from "./projects-claim-transfer";

export function ProjectsClaimAccess({ token }: { token: string }) {
  const t = useCopy();
  const [inline, setInline] = useState(false);
  if (inline) return <ProjectsBuyer token={token} />;
  return (
    <Button
      className="site-primary-action"
      onClick={() => {
        if (stageProjectsClaim(token))
          window.location.assign(t.href("/ui-pro") + "#code");
        else setInline(true);
      }}
    >
      {t("Open Projects code and downloads")}
    </Button>
  );
}
