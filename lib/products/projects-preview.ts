import type { ProductStyle } from "@/lib/product-style";

export { PROJECTS_SLUG } from "./projects-slug";
export const PROJECTS_NAME = "PyColors UI Pro — Projects";

export function isLoopbackHostname(host: string) {
  return ["127.0.0.1", "localhost", "[::1]"].includes(host);
}

// The demo receives its own origin and storage. No buyer credential is passed.
export function projectsDemoOrigin(value: string | undefined) {
  if (!value)
    return process.env.NODE_ENV === "development"
      ? "http://127.0.0.1:4194"
      : null;
  try {
    const url = new URL(value);
    if (
      url.username ||
      url.password ||
      url.search ||
      url.hash ||
      url.pathname !== "/"
    )
      return null;
    return url.protocol === "https:" ||
      (url.protocol === "http:" && isLoopbackHostname(url.hostname))
      ? url.origin
      : null;
  } catch {
    return null;
  }
}

// Called in the browser so origin isolation and the current theme use the host page.
export function projectsDemoUrl(
  demoOrigin: string | null,
  locale: string,
  component?: string,
  view?: string,
  style: ProductStyle = "mono",
) {
  if (!demoOrigin || window.location.origin === demoOrigin) return null;
  const url = new URL(demoOrigin);
  if (
    isLoopbackHostname(url.hostname) &&
    !isLoopbackHostname(window.location.hostname)
  )
    return null;
  url.searchParams.set("lang", locale);
  url.searchParams.set("style", style);
  url.searchParams.set(
    "theme",
    style === "mono" && document.documentElement.classList.contains("dark")
      ? "dark"
      : "light",
  );
  if (component) url.searchParams.set("component", component);
  if (view) url.searchParams.set("view", view);
  return url.href;
}
