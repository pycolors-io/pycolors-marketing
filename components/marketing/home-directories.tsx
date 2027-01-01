import { ArrowUpRight } from "lucide-react";
import { useCopy } from "@/lib/i18n/use-copy";

type Directory = {
  name: string;
  href: `https://${string}`;
};

// Only add a directory after reviewing its permanent PyColors listing.
// Directory inclusion does not imply a customer review or endorsement.
const verifiedDirectories: readonly Directory[] = [
  { name: "Bidme", href: "https://www.bidme.lol/products/pycolors" },
];

export function HomeDirectories({
  directories = verifiedDirectories,
}: {
  directories?: readonly Directory[];
}) {
  const tSite = useCopy();
  const hosts = new Set<string>();
  const listings = directories.filter(({ href }) => {
    const url = URL.parse(href);
    if (!url || url.protocol !== "https:") return false;
    const host = url.hostname.replace(/^www\./, "");
    if (hosts.has(host)) return false;
    hosts.add(host);
    return true;
  });

  if (listings.length < 3) return null;

  return (
    <nav
      aria-labelledby="home-directories"
      className="flex flex-col items-center gap-x-8 gap-y-2 border-t border-border py-5 sm:flex-row sm:flex-wrap sm:justify-center"
    >
      <span id="home-directories" className="text-sm text-muted-foreground">
        {tSite("Discover us on")}
      </span>
      <ul className="flex min-w-0 max-w-full flex-wrap justify-center gap-x-6">
        {listings.map(({ name, href }) => (
          <li key={href} className="min-w-0">
            <a
              href={href}
              className="inline-flex min-h-11 max-w-full items-center gap-1 rounded-sm text-sm font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              <span className="wrap-anywhere">{name}</span>
              <ArrowUpRight
                size={14}
                aria-hidden="true"
                className="shrink-0 text-muted-foreground"
              />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
