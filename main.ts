// Draw the Cutest Puppy
// Entry: ONE image of a cute puppy, drawn entirely with code (shapes and
// pixels — no photo, no copied artwork) and written deterministically to
// $MAKEFUN_OUTPUT_DIR/entry.png (or /output/entry.png when unset).
//
// A Canvas rasterizes a cartoon puppy — big floppy ears, huge glossy eyes,
// pink nose, tongue out, blush cheeks — into a 1024x1024 framebuffer, and a
// small PNG encoder (Node's built-in zlib, no dependencies) writes it out.
// No network, no randomness: the same bytes come out every run.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { deflateSync } from "node:zlib";

type Rgba = [number, number, number, number];

const PALETTE = {
  skyTop: [168, 216, 250, 255] as Rgba,
  skyBottom: [255, 244, 214, 255] as Rgba,
  sun: [255, 214, 92, 255] as Rgba,
  cloud: [255, 255, 255, 255] as Rgba,
  grass: [140, 205, 120, 255] as Rgba,
  grassDark: [110, 185, 95, 255] as Rgba,
  fur: [232, 178, 110, 255] as Rgba,
  furDark: [176, 118, 66, 255] as Rgba,
  furLight: [255, 232, 196, 255] as Rgba,
  ink: [52, 38, 28, 255] as Rgba,
  nose: [214, 92, 110, 255] as Rgba,
  tongue: [244, 130, 150, 255] as Rgba,
  blush: [246, 158, 158, 255] as Rgba,
  bow: [226, 74, 94, 255] as Rgba,
};

class Canvas {
  readonly width: number;
  readonly height: number;
  private readonly data: Uint8Array;

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.data = new Uint8Array(width * height * 4);
  }

  get bytes(): Uint8Array {
    return this.data;
  }

  setPixel(x: number, y: number, c: Rgba): void {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return;
    const i = (y * this.width + x) * 4;
    this.data[i] = c[0];
    this.data[i + 1] = c[1];
    this.data[i + 2] = c[2];
    this.data[i + 3] = c[3];
  }

  /** Blend color `c` over the pixel at (x, y) with weight `t` in [0, 1]. */
  glaze(x: number, y: number, c: Rgba, t: number): void {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return;
    const i = (y * this.width + x) * 4;
    this.data[i] = Math.round(this.data[i] * (1 - t) + c[0] * t);
    this.data[i + 1] = Math.round(this.data[i + 1] * (1 - t) + c[1] * t);
    this.data[i + 2] = Math.round(this.data[i + 2] * (1 - t) + c[2] * t);
  }

  fillRect(x0: number, y0: number, x1: number, y1: number, c: Rgba): void {
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) this.setPixel(x, y, c);
    }
  }

  /** Filled ellipse, optionally rotated by `angle` radians. */
  fillEllipse(cx: number, cy: number, rx: number, ry: number, c: Rgba, angle = 0): void {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const r = Math.max(rx, ry);
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx;
        const dy = y - cy;
        const u = dx * cos + dy * sin;
        const v = -dx * sin + dy * cos;
        if ((u * u) / (rx * rx) + (v * v) / (ry * ry) <= 1) {
          this.setPixel(x, y, c);
        }
      }
    }
  }

  fillCircle(cx: number, cy: number, r: number, c: Rgba): void {
    this.fillEllipse(cx, cy, r, r, c);
  }

  /** Soft disc with quadratic radial falloff, for glow and blush. */
  softDisc(cx: number, cy: number, r: number, c: Rgba, alpha: number): void {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const d = Math.hypot(x - cx, y - cy) / r;
        if (d > 1) continue;
        this.glaze(x, y, c, alpha * (1 - d * d));
      }
    }
  }
}

function mix(a: Rgba, b: Rgba, t: number): Rgba {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
    255,
  ];
}

function paintBackground(cv: Canvas): void {
  const { width: W, height: H } = cv;
  for (let y = 0; y < H; y++) {
    const c = mix(PALETTE.skyTop, PALETTE.skyBottom, y / (H - 1));
    for (let x = 0; x < W; x++) cv.setPixel(x, y, c);
  }
  // Sun with a soft glow, top left.
  cv.softDisc(170, 150, 130, PALETTE.sun, 0.55);
  cv.fillCircle(170, 150, 62, PALETTE.sun);
  // Clouds.
  cv.fillEllipse(760, 130, 110, 34, PALETTE.cloud);
  cv.fillEllipse(830, 115, 80, 30, PALETTE.cloud);
  cv.fillEllipse(700, 118, 70, 26, PALETTE.cloud);
  cv.fillEllipse(300, 250, 90, 28, PALETTE.cloud);
  cv.fillEllipse(360, 238, 64, 24, PALETTE.cloud);
  // Grass hill at the bottom.
  for (let y = 880; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const hill = 880 + 26 * Math.sin((x / W) * Math.PI);
      if (y >= hill) cv.setPixel(x, y, y % 2 === 0 ? PALETTE.grass : PALETTE.grassDark);
    }
  }
}

function paintPuppy(cv: Canvas): void {
  // Floppy ears behind the head.
  cv.fillEllipse(268, 430, 105, 205, PALETTE.furDark, 0.5);
  cv.fillEllipse(756, 430, 105, 205, PALETTE.furDark, -0.5);
  cv.fillEllipse(288, 445, 72, 165, PALETTE.fur, 0.5);
  cv.fillEllipse(736, 445, 72, 165, PALETTE.fur, -0.5);

  // Head.
  cv.fillEllipse(512, 540, 290, 265, PALETTE.fur);
  // Cream muzzle patch and forehead patch.
  cv.fillEllipse(512, 660, 185, 130, PALETTE.furLight);
  cv.fillEllipse(512, 330, 120, 80, PALETTE.furLight);

  // Huge glossy eyes.
  cv.fillEllipse(395, 500, 62, 78, PALETTE.ink);
  cv.fillEllipse(629, 500, 62, 78, PALETTE.ink);
  cv.fillCircle(378, 472, 20, PALETTE.cloud);
  cv.fillCircle(612, 472, 20, PALETTE.cloud);
  cv.fillCircle(410, 522, 9, PALETTE.cloud);
  cv.fillCircle(644, 522, 9, PALETTE.cloud);

  // Pink nose and mouth.
  cv.fillEllipse(512, 612, 52, 34, PALETTE.nose);
  cv.fillCircle(492, 600, 12, PALETTE.cloud);
  // Mouth: two small arcs drawn as dark dots stepping down-out.
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    cv.fillCircle(Math.round(512 - 8 - 52 * t), Math.round(646 + 34 * t * t), 5, PALETTE.ink);
    cv.fillCircle(Math.round(512 + 8 + 52 * t), Math.round(646 + 34 * t * t), 5, PALETTE.ink);
  }
  // Tongue sticking out.
  cv.fillEllipse(512, 716, 42, 52, PALETTE.tongue);
  cv.fillEllipse(512, 700, 42, 26, PALETTE.tongue);

  // Blush cheeks.
  cv.softDisc(300, 620, 52, PALETTE.blush, 0.75);
  cv.softDisc(724, 620, 52, PALETTE.blush, 0.75);

  // Little red bow on the right ear.
  cv.fillEllipse(742, 268, 34, 22, PALETTE.bow, 0.5);
  cv.fillEllipse(798, 268, 34, 22, PALETTE.bow, -0.5);
  cv.fillCircle(770, 268, 16, PALETTE.bow);

  // Front paws peeking at the bottom.
  cv.fillEllipse(400, 905, 95, 55, PALETTE.fur);
  cv.fillEllipse(624, 905, 95, 55, PALETTE.fur);
  cv.fillEllipse(400, 892, 88, 40, PALETTE.furLight);
  cv.fillEllipse(624, 892, 88, 40, PALETTE.furLight);
  // Toe lines.
  cv.fillRect(392, 872, 396, 912, PALETTE.furDark);
  cv.fillRect(616, 872, 620, 912, PALETTE.furDark);
}

class PngEncoder {
  private static readonly CRC_TABLE = (() => {
    const table = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      table[n] = c >>> 0;
    }
    return table;
  })();

  private static crc32(buf: Buffer): number {
    let c = 0xffffffff;
    for (const byte of buf) c = PngEncoder.CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }

  private static chunk(type: string, data: Buffer): Buffer {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const typeBuf = Buffer.from(type, "ascii");
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(PngEncoder.crc32(Buffer.concat([typeBuf, data])), 0);
    return Buffer.concat([len, typeBuf, data, crc]);
  }

  static encode(cv: Canvas): Buffer {
    const { width: W, height: H } = cv;
    const raw = Buffer.alloc(H * (1 + W * 4));
    for (let y = 0; y < H; y++) {
      raw[y * (1 + W * 4)] = 0; // filter: none
      raw.set(cv.bytes.subarray(y * W * 4, (y + 1) * W * 4), y * (1 + W * 4) + 1);
    }
    const ihdr = Buffer.alloc(13);
    ihdr.writeUInt32BE(W, 0);
    ihdr.writeUInt32BE(H, 4);
    ihdr[8] = 8; // bit depth
    ihdr[9] = 6; // color type RGBA
    ihdr[10] = 0;
    ihdr[11] = 0;
    ihdr[12] = 0;
    return Buffer.concat([
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      PngEncoder.chunk("IHDR", ihdr),
      PngEncoder.chunk("IDAT", deflateSync(raw, { level: 9 })),
      PngEncoder.chunk("IEND", Buffer.alloc(0)),
    ]);
  }
}

function main(): void {
  const cv = new Canvas(1024, 1024);
  paintBackground(cv);
  paintPuppy(cv);
  const png = PngEncoder.encode(cv);
  if (png.length > 1_048_576) {
    throw new Error(`entry.png too large: ${png.length} bytes (max 1 MiB)`);
  }
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.png");
  writeFileSync(outPath, png);
  console.log(`wrote ${outPath} (${png.length} bytes, 1024x1024)`);
}

main();
