"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { takeProjectsClaim } from "./projects-claim-transfer";

const ProjectsAccess = createContext("");

export function ProjectsAccessProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState("");

  useEffect(() => {
    function acceptClaim() {
      if (window.location.hash !== "#code") return;
      const claim = takeProjectsClaim();
      if (claim) setToken(claim);
    }

    acceptClaim();
    window.addEventListener("hashchange", acceptClaim);
    return () => window.removeEventListener("hashchange", acceptClaim);
  }, []);

  return <ProjectsAccess value={token}>{children}</ProjectsAccess>;
}

export function useProjectsClaim() {
  return useContext(ProjectsAccess);
}
