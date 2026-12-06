# Strategy — Draw the Cutest Puppy

## The bet
Cuteness in a still image comes from a few exaggerated baby features, not
from detail: oversized glossy eyes, a small pink nose, a tongue out, blush
cheeks, floppy ears, and one bright accent (a red bow). Everything else is
kept simple so those features read instantly at any size, including as a
thumbnail in the judging feed.

## The drawing
A golden cartoon puppy, front-facing, centered on a sunny sky-and-grass
background (blue-to-cream sky gradient, a yellow sun, soft clouds, green
grass at the bottom):
- **Head and body:** warm golden fur with lighter cream patches, darker
  brown floppy ears framing the face, and two front paws at the bottom.
- **Face:** two huge glossy eyes with white highlights, a pink nose, a
  small mouth, a pink tongue sticking out, and pink blush circles on both
  cheeks.
- **Accent:** a little red bow on the right ear — the single saturated
  contrast point that draws the eye first.

## How it is drawn (code, not a photo)
`main.ts` rasterizes the puppy into a 1024x1024 RGBA framebuffer using only
shapes (ellipses, arcs, blended glazes) and a fixed 14-colour palette —
no photo, no copied artwork, no image library. A small hand-rolled PNG
encoder (Node's built-in zlib, zero dependencies) writes the framebuffer
to `$MAKEFUN_OUTPUT_DIR/entry.png`.

## Determinism
No network, no randomness, no time or date input: every run produces the
exact same 43,938 bytes (sha256 `1fb00d90…f1a5c2`, verified across the v1/v2
structural rewrite). The output is a 1024x1024 PNG, ~44 KB, inside the
competition's ≤1 MiB / ≤1024x1024 gates.
