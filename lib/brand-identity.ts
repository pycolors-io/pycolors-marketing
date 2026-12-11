/** Four-tile mark shared by the marketing site and its generated icons. */
export const siteMarkTiles = [
  { x: 2, y: 2, radius: 5, accent: false },
  { x: 26, y: 2, radius: 10, accent: true },
  { x: 2, y: 26, radius: 5, accent: false },
  { x: 26, y: 26, radius: 5, accent: false },
] as const;

/** Canonical P icon and retained illustration wordmark geometry.
 * UI wordmarks use locally hosted Plus Jakarta Sans in components/logo.tsx.
 * Legacy illustration lettering retains optically weighted Geist outlines.
 * Font source and SIL OFL 1.1: public/fonts/geist/README.md and OFL.txt.
 */
export const MARKETING_BRAND = {
  viewBox: "4 3 157.688 39",
  symbol: {
    viewBox: "0 0 24 24",
    // Dense upright stem, regular counter and a precise 45-degree bowl cut.
    path: "M3 3H13.5C17.64 3 21 5.69 21 9V10.5L16.5 15H8.5V21H3ZM8.5 6.5V11.5H13.25C14.91 11.5 16 10.5 16 9S14.91 6.5 13.25 6.5Z",
    transform: "translate(0 0)",
    fillRule: "evenodd",
  },
  mark: {
    viewBox: "0 0 26 26",
    path: "M3 24V2.5Q3 2 3.5 2H14A8 8 0 0 1 14 18H7.5V24Q7.5 24.5 7 24.5H3.5Q3 24.5 3 24ZM7.5 6.5V13.5H14A3.5 3.5 0 0 0 14 6.5Z",
    transform: "translate(3.1325 10.665) scale(1.13 1.415)",
    signaturePath:
      "M2.5 20.85V1.4Q2.5 1 3 1H14.7A8.8 8 0 0 1 14.7 17H7.45V20.85Q7.45 21.25 6.95 21.25H3Q2.5 21.25 2.5 20.85ZM7.45 5.05V12.95H14.7A3.85 3.95 0 0 0 14.7 5.05Z",
  },
  wordmark: {
    transform: "translate(31.3275 34) scale(0.04 -0.04)",
    paths: [
      {
        d: "M103 -150L103 -76L164 -76Q192 -76 205.5 -67.5Q219 -59 226 -40L245 10L216 10L22 530L114 530L272 88L423 530L515 530L300 -67Q285 -110 255 -130Q225 -150 172 -150Z",
        transform: "translate(0 0)",
      },
      {
        d: "M287 -12Q213 -12 158.5 22Q104 56 74 118.5Q44 181 44 265Q44 349 74 411Q104 473 158.5 507.5Q213 542 287 542Q348 542 395.5 520.5Q443 499 473 458Q503 417 512 358L424 352Q415 405 378 433.5Q341 462 287 462Q214 462 173 409.5Q132 357 132 265Q132 173 173 120.5Q214 68 287 68Q341 68 378 98Q415 128 424 188L512 182Q503 123 473 79.5Q443 36 395.5 12Q348 -12 287 -12Z",
        transform: "translate(503 0)",
      },
      {
        d: "M287 -12Q214 -12 159 22Q104 56 74 118.5Q44 181 44 265Q44 350 74 412Q104 474 159 508Q214 542 287 542Q360 542 414.5 508Q469 474 499 412Q529 350 529 265Q529 181 499 118.5Q469 56 414.5 22Q360 -12 287 -12ZM287 68Q360 68 400.5 120.5Q441 173 441 265Q441 357 400.5 409.5Q360 462 287 462Q214 462 173 409.5Q132 357 132 265Q132 173 173 120.5Q214 68 287 68Z",
        transform: "translate(1031 0)",
      },
      {
        d: "M184 0Q138 0 109 24Q80 48 80 100L80 692L164 710L164 107Q164 91 172.5 82.5Q181 74 197 74L243 74L243 0Z",
        transform: "translate(1591 0)",
      },
      {
        d: "M287 -12Q214 -12 159 22Q104 56 74 118.5Q44 181 44 265Q44 350 74 412Q104 474 159 508Q214 542 287 542Q360 542 414.5 508Q469 474 499 412Q529 350 529 265Q529 181 499 118.5Q469 56 414.5 22Q360 -12 287 -12ZM287 68Q360 68 400.5 120.5Q441 173 441 265Q441 357 400.5 409.5Q360 462 287 462Q214 462 173 409.5Q132 357 132 265Q132 173 173 120.5Q214 68 287 68Z",
        transform: "translate(1844 0)",
      },
      {
        d: "M80 0L80 530L154 530L158 396L150 399Q160 467 193.5 498.5Q227 530 283 530L335 541L335 461L284 450Q244 450 217.5 435.5Q191 421 177.5 392.5Q164 364 164 320L164 0Z",
        transform: "translate(2399 0)",
      },
      {
        d: "M273 -12Q200 -12 150.5 11Q101 34 74.5 74.5Q48 115 44 167L132 173Q140 125 171.5 96.5Q203 68 273 68Q327 68 356.5 85.5Q386 103 386 142Q386 163 376.5 177Q367 191 339 201.5Q311 212 257 222Q183 236 141 257Q99 278 82 308Q65 338 65 380Q65 451 117.5 496.5Q170 542 266 542Q336 542 380.5 517.5Q425 493 448 454Q471 415 476 372L388 366Q386 391 373 413Q360 435 334 448.5Q308 462 264 462Q207 462 180 440Q153 418 153 384Q153 358 163.5 341.5Q174 325 200.5 314.5Q227 304 273 296Q351 283 395 263Q439 243 456.5 213.5Q474 184 474 142Q474 69 417.5 28.5Q361 -12 273 -12Z",
        transform: "translate(2730 0)",
      },
    ],
    strokeWidth: 64,
  },
} as const;
