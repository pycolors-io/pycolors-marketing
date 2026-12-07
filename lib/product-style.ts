export const SITE_STYLE_STORAGE_KEY = "pycolors:site-style:v1";

export const PRODUCT_STYLE_NAMES = {
  mono: "Monochrome",
  signature: "Signature",
  horizon: "Horizon",
  azur: "Azur",
} as const;

export type ProductStyle = keyof typeof PRODUCT_STYLE_NAMES;

export function isProductStyle(value: unknown): value is ProductStyle {
  return typeof value === "string" && Object.hasOwn(PRODUCT_STYLE_NAMES, value);
}
