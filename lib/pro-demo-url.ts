import type { AppearancePalette } from "@/lib/appearance-contract";

// App-owned URL contract: these apps also ship independently of the monorepo.
// Starter Pro validates `palette` against its own reviewed presets.
export function proDemoUrl(
  destination = "/dashboard",
  palette?: AppearancePalette,
) {
  const configured =
    process.env.NEXT_PUBLIC_STARTER_PRO_DEMO_URL ||
    "https://pro-demo.pycolors.io/demo";
  try {
    const url = new URL(configured);
    const local = ["localhost", "127.0.0.1"].includes(url.hostname);
    if (
      (url.protocol !== "https:" && !(url.protocol === "http:" && local)) ||
      url.username ||
      url.password ||
      url.search ||
      url.hash ||
      !["/", "/demo"].includes(url.pathname)
    )
      return null;
    const match = ["/projects", "/admin", "/settings", "/billing"].find(
      (path) => destination === path || destination.startsWith(`${path}/`),
    );
    url.pathname = "/demo";
    url.searchParams.set("destination", match || "/dashboard");
    if (palette && /^[a-z][a-z0-9-]{1,40}$/u.test(palette))
      url.searchParams.set("palette", palette);
    return url.toString();
  } catch {
    return null;
  }
}
