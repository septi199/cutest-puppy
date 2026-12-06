# Notes — Draw the Cutest Puppy

- Bounty: https://make.fun/bounty/u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8
- Prize: $2 in USDC, 1 paid place. Entry fee: none. Deadline: 7 Dec 2026, 03:35 WIB.
- Entry: `main.ts` draws ONE cute puppy image entirely with code (shapes and
  pixels rasterized into a framebuffer — no photo, no copied artwork) and
  writes it to `$MAKEFUN_OUTPUT_DIR/entry.png` (or `/output/entry.png`).
- The drawing: a golden cartoon puppy with big floppy ears, huge glossy eyes,
  pink nose, tongue out, blush cheeks, a red bow, and front paws — on a sunny
  sky-and-grass background. 1024x1024 PNG, ~44 KB (gate: ≤1 MiB, ≤1024x1024).
- PNG encoding is done in-process with Node's built-in zlib; no dependencies,
  no network, no randomness — the same bytes come out every run (verified:
  sha256 `1fb00d90…f1a5c2` across the v1/v2 structural rewrite).
- Run: `node main.ts` (Node 24+, no dependencies).
