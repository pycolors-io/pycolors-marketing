import {
  MAX_THEME_CONFIGURATION_BYTES,
  parseThemeConfiguration,
} from "./theme-configuration";

const SHARE_PREFIX = "#theme=";
const MAX_FRAGMENT_LENGTH = 8 * 1024;
const INVALID_LINK = {
  ok: false,
  message: "This theme link could not be opened.",
} as const;

/** Fragments keep the editable configuration out of the request to the server. */
export function createThemeShareLink(
  currentUrl: string,
  configuration: string,
) {
  if (
    new TextEncoder().encode(configuration).byteLength >
    MAX_THEME_CONFIGURATION_BYTES
  )
    return null;
  const { origin, pathname } = new URL(currentUrl);
  const compact = JSON.stringify(JSON.parse(configuration));
  const hash = SHARE_PREFIX + encodeURIComponent(compact);
  return hash.length <= MAX_FRAGMENT_LENGTH ? origin + pathname + hash : null;
}

export function readThemeShareLink(hash: string) {
  if (!hash.startsWith(SHARE_PREFIX)) return null;
  if (hash.length > MAX_FRAGMENT_LENGTH) return INVALID_LINK;
  try {
    const restored = parseThemeConfiguration(
      decodeURIComponent(hash.slice(SHARE_PREFIX.length)),
    );
    return restored.ok ? restored : INVALID_LINK;
  } catch {
    return INVALID_LINK;
  }
}
