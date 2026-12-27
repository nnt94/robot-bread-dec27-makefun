// A tiny earnest kitchen robot, dusted in flour, proudly presenting a
// hilariously lopsided sourdough loaf. Programmatic 1024x1024 PNG,
// Node built-ins only (node:zlib), deterministic.
import { deflateSync } from 'node:zlib';
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const W = 1024, H = 1024;
const px = new Uint8Array(W * H * 3);
type C = [number, number, number];
const INK: C = [43, 36, 48], CREAM: C = [255, 243, 214], WHITE: C = [255, 252, 245];
const TEAL: C = [64, 170, 168], TEAL_D: C = [38, 118, 122], MINT: C = [168, 224, 205];
const RED: C = [214, 74, 62], GOLD: C = [242, 183, 74], CRUST: C = [196, 116, 44];
const CRUST_D: C = [146, 76, 30], CRUMB: C = [250, 222, 160], PINK: C = [244, 150, 140];
const WALL: C = [250, 226, 188], TILE: C = [244, 205, 160], WOOD: C = [168, 106, 62];
const WOOD_D: C = [122, 72, 40], GREY: C = [150, 158, 170], STEEL: C = [196, 206, 216];

function blend(x: number, y: number, c: C, a = 1) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = Math.round(px[i] * (1 - a) + c[0] * a);
  px[i + 1] = Math.round(px[i + 1] * (1 - a) + c[1] * a);
  px[i + 2] = Math.round(px[i + 2] * (1 - a) + c[2] * a);
}
function rect(x0: number, y0: number, x1: number, y1: number, c: C, a = 1) {
  for (let y = Math.max(0, y0 | 0); y < Math.min(H, y1); y++)
    for (let x = Math.max(0, x0 | 0); x < Math.min(W, x1); x++) blend(x, y, c, a);
}
function ellipse(cx: number, cy: number, rx: number, ry: number, c: C, a = 1) {
  for (let y = Math.max(0, (cy - ry) | 0); y < Math.min(H, cy + ry); y++)
    for (let x = Math.max(0, (cx - rx) | 0); x < Math.min(W, cx + rx); x++) {
      const dx = (x - cx) / rx, dy = (y - cy) / ry;
      if (dx * dx + dy * dy <= 1) blend(x, y, c, a);
    }
}
function ring(cx: number, cy: number, rx: number, ry: number, w: number, c: C, a = 1) {
  for (let y = Math.max(0, (cy - ry - w) | 0); y < Math.min(H, cy + ry + w); y++)
    for (let x = Math.max(0, (cx - rx - w) | 0); x < Math.min(W, cx + rx + w); x++) {
      const dx = (x - cx) / rx, dy = (y - cy) / ry, d = Math.sqrt(dx * dx + dy * dy);
      if (Math.abs(d - 1) * Math.min(rx, ry) <= w / 2) blend(x, y, c, a);
    }
}
function rrect(x0: number, y0: number, x1: number, y1: number, r: number, c: C, a = 1) {
  for (let y = Math.max(0, y0 | 0); y < Math.min(H, y1); y++)
    for (let x = Math.max(0, x0 | 0); x < Math.min(W, x1); x++) {
      const qx = Math.max(x0 + r - x, 0, x - (x1 - r));
      const qy = Math.max(y0 + r - y, 0, y - (y1 - r));
      if (qx * qx + qy * qy <= r * r) blend(x, y, c, a);
    }
}
function poly(pts: [number, number][], c: C, a = 1) {
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  for (let y = Math.max(0, Math.min(...ys) | 0); y < Math.min(H, Math.max(...ys)); y++)
    for (let x = Math.max(0, Math.min(...xs) | 0); x < Math.min(W, Math.max(...xs)); x++) {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
      }
      if (inside) blend(x, y, c, a);
    }
}
function line(x0: number, y0: number, x1: number, y1: number, w: number, c: C, a = 1) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * 2;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    ellipse(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, w / 2, w / 2, c, a);
  }
}
function curve(p0: [number, number], p1: [number, number], p2: [number, number], w: number, c: C, a = 1) {
  for (let i = 0; i <= 60; i++) {
    const t = i / 60, u = 1 - t;
    ellipse(u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
            u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1], w / 2, w / 2, c, a);
  }
}
let seed = 20261227;
const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;

// ---- warm kitchen ----
rect(0, 0, W, H, WALL);
for (let y = 0; y < 760; y += 96) rect(0, y, W, y + 5, TILE);
for (let x = 0; x < W; x += 128) rect(x, 0, x + 5, 760, TILE);
// window with morning light, top right
rrect(742, 56, 968, 300, 26, WOOD_D); rrect(762, 76, 948, 280, 18, [255, 236, 180]);
ellipse(882, 140, 42, 42, GOLD);
poly([[762, 280], [830, 196], [900, 280]], [150, 196, 140]);
poly([[842, 280], [910, 214], [948, 280]], [118, 172, 118]);
rect(848, 76, 862, 280, WOOD_D); rect(762, 170, 948, 184, WOOD_D);
// hanging utensils, top left
line(96, 40, 96, 150, 8, WOOD_D); ellipse(96, 186, 30, 40, STEEL); ellipse(96, 186, 18, 28, GREY);
line(196, 40, 196, 140, 8, WOOD_D); rrect(172, 140, 220, 226, 10, STEEL);
for (let i = 0; i < 4; i++) rect(180 + i * 11, 150, 185 + i * 11, 196, GREY);
// shelf with jars
rect(56, 330, 330, 348, WOOD); rect(56, 348, 330, 358, WOOD_D);
rrect(84, 252, 150, 330, 14, [250, 240, 220]); rect(84, 252, 150, 272, RED);
ellipse(117, 302, 24, 18, WHITE);
rrect(176, 268, 232, 330, 12, [255, 226, 170]); rect(176, 268, 232, 286, TEAL_D);
ellipse(204, 306, 18, 14, GOLD);
rrect(254, 244, 318, 330, 14, [238, 220, 196]); rect(254, 244, 318, 264, WOOD_D);
ellipse(286, 300, 22, 20, CRUST);

// ---- counter + oven ----
rect(0, 760, W, 800, WOOD); rect(0, 800, W, H, [196, 132, 84]);
for (let x = 40; x < W; x += 170) rect(x, 820, x + 6, 1000, WOOD_D, 0.35);
// oven front right, door ajar glow
rrect(700, 560, 986, 800, 22, [92, 96, 110]);
rrect(728, 596, 958, 748, 16, [52, 44, 52]);
rrect(744, 612, 942, 732, 12, [255, 150, 60]);
ellipse(843, 676, 86, 34, [255, 196, 90]);
rect(728, 560, 958, 584, STEEL);
for (let i = 0; i < 4; i++) { ellipse(772 + i * 52, 572, 13, 13, INK); ellipse(772 + i * 52, 572, 6, 6, GOLD); }
// flour sack tipped on counter, spilling
poly([[96, 760], [150, 636], [262, 636], [300, 760]], [238, 222, 196]);
poly([[150, 636], [262, 636], [246, 682], [168, 682]], WHITE);
ellipse(206, 716, 34, 26, CRUST); ellipse(206, 710, 22, 16, CRUMB);
ellipse(330, 756, 92, 22, WHITE); ellipse(420, 766, 60, 16, WHITE, 0.9);
for (let i = 0; i < 46; i++) ellipse(280 + rnd() * 260, 724 + rnd() * 52, 3 + rnd() * 5, 2 + rnd() * 3, WHITE, 0.85);

// ---- stool the tiny robot stands on, tiptoe ----
ellipse(452, 972, 190, 26, [0, 0, 0], 0.16);
rect(330, 884, 574, 918, WOOD); rect(330, 884, 574, 896, WOOD_D);
poly([[356, 918], [392, 918], [378, 992], [348, 992]], WOOD_D);
poly([[512, 918], [548, 918], [556, 992], [526, 992]], WOOD_D);
rect(360, 946, 544, 962, WOOD);

// ---- robot body (tiny, earnest) ----
const CX = 452;
// legs tiptoe on stool
line(CX - 52, 768, CX - 66, 884, 34, TEAL_D); line(CX + 52, 768, CX + 70, 884, 34, TEAL_D);
ellipse(CX - 72, 890, 44, 16, RED); ellipse(CX + 78, 890, 44, 16, RED);
// body
rrect(CX - 118, 520, CX + 118, 786, 52, TEAL);
ellipse(CX - 70, 568, 42, 60, MINT, 0.55);
// apron with flour handprints
poly([[CX - 82, 600], [CX + 82, 600], [CX + 96, 782], [CX - 96, 782]], CREAM);
rect(CX - 82, 600, CX + 82, 622, RED);
ellipse(CX - 34, 690, 20, 24, WHITE); ellipse(CX + 40, 724, 17, 20, WHITE);
for (let i = 0; i < 5; i++) {
  ellipse(CX - 52 + i * 10, 662 - Math.abs(i - 2) * 4, 5, 9, WHITE);
  ellipse(CX + 24 + i * 9, 698 - Math.abs(i - 2) * 3, 4, 8, WHITE);
}
ellipse(CX + 6, 642, 15, 15, GOLD); ring(CX + 6, 642, 15, 15, 5, CRUST_D); // badge button
// flour handprint on the apron hem that shows below the tray
ellipse(CX - 44, 744, 18, 21, WHITE);
for (let i = 0; i < 5; i++) ellipse(CX - 60 + i * 9, 718 - Math.abs(i - 2) * 3, 4, 8, WHITE);
ellipse(CX + 52, 756, 26, 12, WHITE, 0.9);
// arms stretched forward, presenting the tray to the viewer
line(CX - 104, 572, CX - 238, 690, 40, TEAL_D);
line(CX + 104, 572, CX + 242, 690, 40, TEAL_D);
ellipse(CX - 242, 694, 30, 30, STEEL); ellipse(CX + 246, 694, 30, 30, STEEL);
for (let i = 0; i < 3; i++) {
  line(CX - 258 + i * 16, 676, CX - 268 + i * 18, 648, 11, GREY);
  line(CX + 230 + i * 16, 676, CX + 220 + i * 18, 648, 11, GREY);
}
// head
rrect(CX - 128, 292, CX + 128, 526, 64, STEEL);
rrect(CX - 104, 318, CX + 104, 500, 52, [44, 52, 66]);
// ears / antenna
ellipse(CX - 136, 410, 20, 34, RED); ellipse(CX + 136, 410, 20, 34, RED);
line(CX - 110, 316, CX - 168, 262, 10, GREY); ellipse(CX - 176, 254, 17, 17, GOLD);
// proud closed happy eyes (upward arcs), big smile, rosy cheeks
curve([CX - 78, 412], [CX - 48, 378], [CX - 18, 412], 13, [140, 240, 220]);
curve([CX + 18, 412], [CX + 48, 378], [CX + 78, 412], 13, [140, 240, 220]);
curve([CX - 40, 440], [CX, 486], [CX + 40, 440], 13, [140, 240, 220]);
ellipse(CX - 76, 448, 22, 14, PINK, 0.85); ellipse(CX + 76, 448, 22, 14, PINK, 0.85);
// flour dusted all over face and head
ellipse(CX - 88, 350, 34, 20, WHITE, 0.95); ellipse(CX + 92, 368, 28, 17, WHITE, 0.9);
ellipse(CX - 20, 330, 40, 16, WHITE, 0.85); ellipse(CX + 30, 492, 36, 15, WHITE, 0.8);
ellipse(CX - 112, 478, 22, 26, WHITE, 0.85);
for (let i = 0; i < 60; i++)
  ellipse(CX - 130 + rnd() * 260, 296 + rnd() * 220, 2 + rnd() * 5, 2 + rnd() * 4, WHITE, 0.75);
// oversized flopped chef hat
ellipse(CX - 66, 286, 86, 62, WHITE); ellipse(CX + 62, 278, 92, 70, WHITE);
ellipse(CX, 246, 104, 76, WHITE);
ellipse(CX + 128, 314, 58, 40, WHITE); // flop drooping right
rrect(CX - 118, 290, CX + 118, 342, 20, [238, 232, 220]);
rect(CX - 118, 326, CX + 118, 342, [214, 204, 188]);
ellipse(CX - 40, 234, 34, 20, [238, 232, 220]); ellipse(CX + 70, 224, 28, 17, [238, 232, 220]);
ellipse(CX + 150, 348, 16, 22, WHITE); // flour blob dripping off flop

// ---- tray + hilariously lopsided sourdough, presented at chest height ----
ellipse(CX + 6, 700, 252, 30, GREY); ellipse(CX + 6, 690, 252, 30, STEEL);
ellipse(CX + 6, 686, 226, 24, [226, 234, 242]);
// loaf: giant bubble dome on the left, sad flat slope on the right
ellipse(CX - 96, 586, 138, 104, CRUST);          // huge left dome
ellipse(CX + 92, 648, 128, 48, CRUST);           // flat right tail
poly([[CX - 210, 682], [CX - 190, 562], [CX - 40, 498], [CX + 60, 586], [CX + 210, 656], [CX + 216, 682]], CRUST);
ellipse(CX - 120, 550, 84, 54, [222, 146, 66]);  // baked highlight
ellipse(CX + 120, 654, 66, 24, [222, 146, 66]);
curve([CX - 206, 676], [CX, 700], [CX + 212, 676], 10, CRUST_D); // dark baked base
// ear: a thin curved flap peeling off the dome
curve([CX - 30, 514], [CX + 26, 492], [CX + 62, 534], 16, CRUST_D);
curve([CX - 24, 522], [CX + 24, 504], [CX + 52, 536], 8, CRUMB);
// scoring slashes
curve([CX - 176, 586], [CX - 128, 552], [CX - 76, 574], 15, CRUMB);
curve([CX - 150, 632], [CX - 104, 606], [CX - 58, 622], 13, CRUMB);
curve([CX + 66, 646], [CX + 116, 630], [CX + 164, 644], 11, CRUMB);
// flour dusting on crust
for (let i = 0; i < 40; i++)
  ellipse(CX - 200 + rnd() * 400, 514 + rnd() * 150, 3 + rnd() * 7, 2 + rnd() * 4, WHITE, 0.55);
// steam curls beside the loaf, one heart-shaped puff
curve([CX - 252, 560], [CX - 286, 508], [CX - 244, 462], 13, WHITE, 0.9);
curve([CX + 256, 596], [CX + 226, 548], [CX + 262, 504], 11, WHITE, 0.85);
ellipse(CX + 272, 448, 22, 20, WHITE, 0.95); ellipse(CX + 308, 448, 22, 20, WHITE, 0.95);
poly([[CX + 254, 456], [CX + 326, 456], [CX + 290, 502]], WHITE);
// sparkles of pride around loaf
for (const [sx, sy, s] of [[CX - 296, 620, 20], [CX + 300, 530, 17], [CX - 272, 478, 14], [CX + 304, 676, 13]] as const) {
  poly([[sx, sy - s], [sx + s * 0.28, sy - s * 0.28], [sx + s, sy], [sx + s * 0.28, sy + s * 0.28],
        [sx, sy + s], [sx - s * 0.28, sy + s * 0.28], [sx - s, sy], [sx - s * 0.28, sy - s * 0.28]], GOLD);
}
// flour footprints from sack to stool
for (let i = 0; i < 5; i++) ellipse(300 + i * 34, 812 + (i % 2) * 26, 13, 8, WHITE, 0.8);

// ---- PNG encode + validate ----
const crcTable = new Int32Array(256).map((_, n) => {
  let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c;
});
function crc32(buf: Buffer) {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
const raw = Buffer.alloc(H * (1 + W * 3));
for (let y = 0; y < H; y++) {
  raw[y * (1 + W * 3)] = 0;
  Buffer.from(px.buffer, y * W * 3, W * 3).copy(raw, y * (1 + W * 3) + 1);
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8; ihdr[9] = 2; // 8-bit RGB
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0)),
]);
const out = process.env.ENTRY_OUT || '/output/entry.png';
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, png);
const back = readFileSync(out);
const w = back.readUInt32BE(16), h = back.readUInt32BE(20);
if (w !== 1024 || h !== 1024 || back.length > 1048576) throw new Error(`gate fail ${w}x${h} ${back.length}`);
console.log(`wrote ${out}: ${back.length} bytes, ${w}x${h}, gate PASS`);
