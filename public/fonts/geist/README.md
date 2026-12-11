# Geist fonts

Unmodified variable WOFF2 fonts from [vercel/geist-font](https://github.com/vercel/geist-font), pinned to commit `10dc7658f13c38a474cde201bb09a4617267545b`.

- `Geist-Variable.woff2`: `fonts/Geist/webfonts/Geist[wght].woff2`
- `GeistMono-Variable.woff2`: `fonts/GeistMono/webfonts/GeistMono[wght].woff2`
- License: SIL Open Font License 1.1, included in `OFL.txt`.

The marketing app loads these files through `next/font/local`. Sans is preloaded; Mono loads when code or monospace UI is rendered. No external font request is required at build or runtime.

Legacy product illustrations retain optically weighted static wordmark outlines from Geist Regular. The shared site logo uses the local [Plus Jakarta Sans](../plus-jakarta-sans/README.md) font for its complete wordmark. The separate geometric P remains a vector for favicons and app icons.
