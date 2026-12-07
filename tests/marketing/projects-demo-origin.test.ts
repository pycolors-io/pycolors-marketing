import { afterEach, expect, it, vi } from "vitest";
import {
  projectsDemoOrigin,
  projectsDemoUrl,
} from "@/lib/products/projects-preview";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it("uses the compiled loopback preview by default only during development", () => {
  vi.stubEnv("NODE_ENV", "development");
  expect(projectsDemoOrigin("")).toBe("http://127.0.0.1:4194");
  expect(projectsDemoOrigin("https://demo.example.com")).toBe(
    "https://demo.example.com",
  );
  expect(projectsDemoOrigin("http://demo.example.com")).toBeNull();
  vi.stubEnv("NODE_ENV", "production");
  expect(projectsDemoOrigin(undefined)).toBeNull();
});

it("keeps local services and the host origin out of previews on a public page", () => {
  const origin = "https://marketing.example.com";
  vi.stubGlobal("window", { location: new URL(origin) });
  expect(projectsDemoUrl("http://127.0.0.1:4194", "fr")).toBeNull();
  expect(projectsDemoUrl(origin, "fr")).toBeNull();
  const url = projectsDemoUrl(
    "https://demo.example.com",
    "fr",
    undefined,
    "board",
  );
  expect(url && new URL(url).searchParams.get("view")).toBe("board");
});

it("opens a new demo in the selected product palette while preserving the host's dark mode", () => {
  const demo = "https://demo.example.com";
  document.documentElement.classList.add("dark");
  try {
    for (const style of ["mono", "signature", "horizon", "azur"] as const) {
      const url = new URL(
        projectsDemoUrl(demo, "fr", "project-editor", undefined, style)!,
      );
      expect(url.searchParams.get("style")).toBe(style);
      expect(url.searchParams.get("lang")).toBe("fr");
      expect(url.searchParams.get("component")).toBe("project-editor");
      expect(url.searchParams.get("theme")).toBe(
        style === "mono" ? "dark" : "light",
      );
      expect(document.documentElement).toHaveClass("dark");
    }
  } finally {
    document.documentElement.classList.remove("dark");
  }
});
