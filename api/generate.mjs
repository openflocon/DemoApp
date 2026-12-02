// Static demo API generator for "Flocon Shop". Deterministic, zero dependencies.
// Usage: node api/generate.mjs [outDir]   (default: api/dist)
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const BASE_URL = 'https://openflocon.github.io/DemoApp/api/dist/';

// [title, brand, price (EUR), rating, stock, kind (silhouette)]
// One brand per product category; one seller ("<Brand> Official") per brand.
const CATALOG = [
  ['Nova ANC Headphones', 'Soniq', 129.9, 4.5, 42, 'headphones'],
  ['Pulse Mini Speaker', 'Soniq', 59.0, 4.2, 120, 'speaker'],
  ['Drift Air Earbuds', 'Soniq', 89.9, 4.4, 75, 'earbuds'],
  ['Orbit S2 Watch', 'Chronex', 199.0, 4.1, 33, 'watch'],
  ['Fit Loop Band', 'Chronex', 49.9, 3.9, 210, 'band'],
  ['Slate 10 Tablet', 'Tabula', 329.0, 4.3, 18, 'tablet'],
  ['Page Light E-Reader', 'Tabula', 119.0, 4.6, 60, 'ereader'],
  ['Kairo Mechanical Keyboard', 'Keyra', 99.0, 4.7, 54, 'keyboard'],
  ['Glide Pro Mouse', 'Keyra', 45.5, 4.3, 140, 'mouse'],
  ['Nexus 7 USB-C Hub', 'Keyra', 39.9, 4.0, 300, 'hub'],
  ['Clarity 4K Webcam', 'Optia', 109.0, 4.2, 28, 'webcam'],
  ['Echo Studio Microphone', 'Optia', 149.0, 4.6, 22, 'mic'],
  ['Vista 27" Monitor', 'Optia', 279.0, 4.4, 15, 'monitor'],
  ['Volt 65W Charger', 'Voltaic', 34.9, 4.5, 400, 'charger'],
  ['Reserve 20K Power Bank', 'Voltaic', 44.0, 4.3, 180, 'battery'],
  ['Spark Smart Plug', 'Hexa Home', 19.9, 4.0, 500, 'plug'],
  ['Prism RGB Bulb', 'Lumio', 14.9, 4.1, 350, 'bulb'],
  ['Zen Thermostat', 'Hexa Home', 89.0, 4.4, 47, 'thermostat'],
  ['Cocoon Indoor Camera', 'Hexa Home', 59.9, 4.2, 95, 'camera'],
  ['Nimbus Robot Vacuum', 'Hexa Home', 249.0, 4.5, 20, 'robot'],
  ['Breeze Air Purifier', 'Aeris', 159.0, 4.3, 36, 'purifier'],
  ['Mist Humidifier', 'Aeris', 54.9, 4.0, 88, 'humidifier'],
  ['Calm Tower Fan', 'Aeris', 79.0, 4.1, 64, 'fan'],
  ['Barista One Coffee Maker', 'Fornelo', 139.0, 4.6, 29, 'coffee'],
  ['Ember Kettle', 'Fornelo', 49.0, 4.2, 110, 'kettle'],
  ['Whirlwind Blender', 'Fornelo', 69.9, 4.4, 70, 'blender'],
  ['Aurora Lamp', 'Lumio', null, 4.8, 12, 'lamp'], // controlled anomaly: null price
  ['Halo Desk Lamp', 'Lumio', 64.0, 4.3, 52, 'desklamp'],
  ['Wall Sound Frame', 'Soniq', 189.0, 4.0, 14, 'frame'],
  ['Dock 3-in-1 Charging Station', 'Voltaic', 79.9, 4.5, 66, 'dock'],
];

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const sellerOf = (brand) => ({ id: `sel-${slug(brand)}`, name: `${brand} Official` });

// ---------- minimal PNG encoder ----------
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function encodePng(width, height, rgb) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // RGB
  const stride = width * 3;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0; // filter none
    rgb.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

// ---------- product visuals: simple silhouettes on a soft studio background ----------
const SIZE = 600;
const R = (cx, cy, w, h, r, c, a = 1) => ({ t: 'r', cx, cy, w, h, r, c, a });
const C = (cx, cy, r, c, a = 1) => ({ t: 'c', cx, cy, r, c, a });
const ARC = (cx, cy, r, th, c) => ({ t: 'arc', cx, cy, r, th, c, a: 1 });
const TRAP = (cx, y0, y1, tw, bw, c) => ({ t: 'trap', cx, y0, y1, tw, bw, c, a: 1 });

const SHAPES = {
  headphones: () => [ARC(300, 300, 150, 30, 'd'), R(150, 340, 80, 150, 36, 'b'), R(450, 340, 80, 150, 36, 'b'), R(150, 340, 36, 90, 16, 'a'), R(450, 340, 36, 90, 16, 'a')],
  speaker: () => [R(300, 320, 190, 300, 56, 'b'), C(300, 240, 46, 'd'), C(300, 370, 62, 'd'), C(300, 370, 22, 'a')],
  earbuds: () => [R(300, 440, 300, 110, 40, 'b'), C(210, 260, 62, 'b'), R(190, 345, 34, 120, 17, 'b'), C(390, 260, 62, 'b'), R(410, 345, 34, 120, 17, 'b'), C(210, 260, 24, 'a'), C(390, 260, 24, 'a')],
  watch: () => [R(300, 160, 120, 150, 24, 'd'), R(300, 440, 120, 150, 24, 'd'), R(300, 300, 210, 240, 56, 'b'), R(300, 300, 170, 200, 40, 's'), R(300, 300, 8, 90, 4, 'a'), R(300, 300, 60, 8, 4, 'a')],
  band: () => [R(300, 150, 90, 200, 30, 'd'), R(300, 450, 90, 200, 30, 'd'), R(300, 300, 100, 220, 40, 'b'), R(300, 300, 68, 180, 28, 's'), C(300, 260, 16, 'a')],
  tablet: () => [R(300, 300, 340, 440, 36, 'b'), R(300, 300, 300, 400, 14, 's'), R(300, 300, 240, 24, 8, 'a', 0.8), R(300, 350, 180, 18, 8, 'a', 0.5)],
  ereader: () => [R(300, 300, 310, 420, 30, 'd'), R(300, 290, 266, 340, 8, 'l'), R(300, 400, 120, 12, 6, 'b'), R(300, 250, 200, 10, 5, 'd', 0.5), R(300, 280, 200, 10, 5, 'd', 0.5), R(300, 310, 170, 10, 5, 'd', 0.5)],
  keyboard: () => {
    const p = [R(300, 320, 480, 190, 26, 'd')];
    for (let row = 0; row < 3; row++) for (let k = 0; k < 9; k++) p.push(R(116 + k * 46, 266 + row * 50, 36, 36, 8, k % 4 === 0 && row === 0 ? 'a' : 'b'));
    return p;
  },
  mouse: () => [R(300, 320, 190, 290, 92, 'b'), R(300, 245, 4, 110, 2, 'd'), R(300, 232, 26, 50, 13, 'a')],
  hub: () => [R(300, 320, 360, 110, 24, 'b'), R(160, 320, 50, 22, 6, 's'), R(235, 320, 50, 22, 6, 's'), R(310, 320, 50, 22, 6, 's'), R(385, 320, 40, 22, 6, 'a'), R(300, 200, 18, 90, 9, 'd')],
  webcam: () => [R(300, 460, 150, 40, 18, 'd'), R(300, 400, 36, 100, 12, 'd'), C(300, 260, 150, 'b'), C(300, 260, 100, 'd'), C(300, 260, 62, 's'), C(278, 238, 14, 'a')],
  mic: () => [R(300, 220, 140, 240, 70, 'b'), R(300, 220, 100, 200, 50, 'd'), R(300, 400, 26, 110, 10, 'd'), R(300, 470, 200, 26, 13, 'b'), R(300, 190, 70, 8, 4, 'a'), R(300, 220, 70, 8, 4, 'a'), R(300, 250, 70, 8, 4, 'a')],
  monitor: () => [R(300, 460, 220, 24, 12, 'd'), R(300, 410, 50, 80, 6, 'd'), R(300, 260, 460, 280, 22, 'd'), R(300, 258, 430, 250, 10, 's'), R(300, 258, 250, 14, 7, 'a', 0.7)],
  charger: () => [R(240, 175, 26, 70, 8, 'd'), R(360, 175, 26, 70, 8, 'd'), R(300, 330, 210, 220, 36, 'b'), R(300, 360, 70, 24, 12, 'a')],
  battery: () => [R(300, 320, 180, 310, 44, 'b'), R(300, 400, 120, 14, 7, 'a'), C(240, 230, 12, 'a'), C(285, 230, 12, 'a'), C(330, 230, 12, 'd'), C(375, 230, 12, 'd')],
  plug: () => [R(250, 150, 24, 80, 8, 'd'), R(350, 150, 24, 80, 8, 'd'), C(300, 320, 170, 'b'), C(300, 320, 110, 'l'), C(300, 320, 30, 'a')],
  bulb: () => [C(300, 240, 140, 'a'), R(300, 400, 120, 40, 8, 'd'), R(300, 440, 100, 34, 8, 'b'), R(300, 470, 60, 22, 10, 'd'), R(300, 270, 8, 130, 4, 'b')],
  thermostat: () => [C(300, 300, 190, 'b'), C(300, 300, 140, 's'), C(300, 300, 108, 'd'), C(300, 300, 40, 'a')],
  camera: () => [R(300, 470, 190, 36, 16, 'd'), R(300, 430, 50, 60, 10, 'd'), C(300, 290, 150, 'b'), C(300, 290, 100, 'd'), C(300, 290, 62, 's'), C(278, 268, 14, 'a')],
  robot: () => [C(300, 320, 200, 'b'), C(300, 320, 150, 'd'), C(300, 320, 120, 'b'), C(300, 320, 38, 'a'), C(300, 200, 12, 's')],
  purifier: () => [R(300, 310, 230, 380, 46, 'b'), R(300, 210, 170, 14, 7, 'd'), R(300, 245, 170, 14, 7, 'd'), R(300, 280, 170, 14, 7, 'd'), C(300, 380, 30, 'a'), R(300, 450, 150, 16, 8, 'd')],
  humidifier: () => [R(300, 360, 230, 250, 70, 'b'), R(300, 215, 110, 50, 20, 'd'), C(270, 140, 20, 'l', 0.8), C(325, 110, 14, 'l', 0.8), C(300, 80, 10, 'l', 0.8), C(300, 380, 34, 'a')],
  fan: () => [R(300, 500, 200, 26, 13, 'd'), R(300, 430, 32, 150, 10, 'd'), C(300, 250, 170, 'b'), C(300, 250, 140, 'd'), C(300, 250, 110, 'b'), C(300, 250, 34, 'a')],
  coffee: () => [R(300, 320, 280, 380, 40, 'b'), R(300, 190, 280, 80, 40, 'd'), R(300, 420, 160, 70, 8, 's'), R(300, 360, 70, 70, 16, 'a'), R(300, 470, 200, 16, 8, 'd')],
  kettle: () => [R(300, 340, 230, 280, 62, 'b'), R(300, 200, 130, 36, 14, 'd'), R(300, 175, 34, 30, 14, 'a'), R(445, 320, 28, 160, 14, 'd'), R(190, 280, 80, 30, 14, 'b'), R(300, 400, 150, 14, 7, 'a')],
  blender: () => [R(300, 470, 240, 120, 30, 'b'), TRAP(300, 140, 400, 220, 160, 'l'), R(300, 125, 190, 36, 14, 'd'), R(300, 380, 150, 30, 6, 'a', 0.8), C(300, 470, 28, 'a')],
  lamp: () => [TRAP(300, 110, 300, 110, 270, 'b'), TRAP(300, 280, 300, 220, 250, 'a'), R(300, 400, 20, 200, 10, 'd'), R(300, 500, 170, 26, 13, 'd')],
  desklamp: () => [R(300, 500, 200, 26, 13, 'd'), R(300, 340, 18, 300, 9, 'd'), R(240, 190, 18, 160, 9, 'd'), TRAP(190, 120, 250, 70, 190, 'b'), C(190, 260, 22, 'a')],
  frame: () => [R(300, 300, 400, 320, 14, 'd'), R(300, 300, 350, 270, 8, 'l'), C(300, 300, 84, 'b'), C(300, 300, 50, 'd'), C(300, 300, 16, 'a')],
  dock: () => [R(300, 470, 340, 50, 24, 'd'), R(300, 340, 170, 270, 24, 'b'), R(300, 330, 130, 220, 12, 's'), C(300, 440, 14, 'a'), R(470, 420, 70, 140, 18, 'b')],
};

function hsl(h, s, l) {
  h = ((h % 360) + 360) % 360;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => {
    const k = (n + h / 30) % 12;
    return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  return [f(0), f(8), f(4)].map((v) => v * 255);
}

// Coverage in [0,1] (1px anti-aliased edge) of a primitive at pixel (x, y).
function coverage(p, x, y) {
  let d;
  if (p.t === 'c') d = Math.hypot(x - p.cx, y - p.cy) - p.r;
  else if (p.t === 'r') {
    const qx = Math.abs(x - p.cx) - (p.w / 2 - p.r);
    const qy = Math.abs(y - p.cy) - (p.h / 2 - p.r);
    d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - p.r;
  } else if (p.t === 'arc') {
    if (y > p.cy) return 0;
    d = Math.abs(Math.hypot(x - p.cx, y - p.cy) - p.r) - p.th / 2;
  } else {
    if (y < p.y0 || y > p.y1) return 0;
    const half = (p.tw + (p.bw - p.tw) * ((y - p.y0) / (p.y1 - p.y0))) / 2;
    d = Math.abs(x - p.cx) - half;
  }
  return Math.max(0, Math.min(1, 0.5 - d));
}
function bounds(p) {
  if (p.t === 'c') return [p.cx - p.r, p.cy - p.r, p.cx + p.r, p.cy + p.r];
  if (p.t === 'r') return [p.cx - p.w / 2, p.cy - p.h / 2, p.cx + p.w / 2, p.cy + p.h / 2];
  if (p.t === 'arc') return [p.cx - p.r - p.th, p.cy - p.r - p.th, p.cx + p.r + p.th, p.cy];
  return [p.cx - Math.max(p.tw, p.bw) / 2, p.y0, p.cx + Math.max(p.tw, p.bw) / 2, p.y1];
}

function renderImage(id, variant, kind) {
  const hue = (id * 47 + variant * 95) % 360;
  const pal = {
    b: hsl(hue, 0.6, 0.55), d: hsl(hue, 0.3, 0.2), a: hsl(hue + 40, 0.85, 0.78),
    s: hsl(hue, 0.45, 0.1), l: hsl(hue, 0.25, 0.93),
  };
  const buf = Buffer.alloc(SIZE * SIZE * 3);
  const bgIn = hsl(hue, 0.3, 0.97), bgOut = hsl(hue, 0.35, 0.82);
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const t = Math.min(1, Math.hypot(x - 300, y - 250) / 430);
    const o = (y * SIZE + x) * 3;
    for (let i = 0; i < 3; i++) buf[o + i] = bgIn[i] + (bgOut[i] - bgIn[i]) * t * t;
  }
  const mirror = variant % 2 === 1;
  const prims = [{ t: 'c', cx: 300, cy: 545, r: 1, c: 'd', a: 0, shadow: true }, ...SHAPES[kind]()];
  for (const p of prims) {
    if (p.shadow) { // soft elliptical contact shadow
      for (let y = 510; y < 585; y++) for (let x = 90; x < 510; x++) {
        const e = Math.hypot((x - 300) / 210, (y - 545) / 28);
        if (e >= 1) continue;
        const o = (y * SIZE + x) * 3, k = 0.22 * (1 - e) * (1 - e);
        for (let i = 0; i < 3; i++) buf[o + i] *= 1 - k;
      }
      continue;
    }
    const q = mirror ? { ...p, cx: SIZE - p.cx } : p;
    const [x0, y0, x1, y1] = bounds(q);
    const col = pal[q.c];
    for (let y = Math.max(0, Math.floor(y0 - 2)); y <= Math.min(SIZE - 1, Math.ceil(y1 + 2)); y++)
      for (let x = Math.max(0, Math.floor(x0 - 2)); x <= Math.min(SIZE - 1, Math.ceil(x1 + 2)); x++) {
        const a = coverage(q, x + 0.5, y + 0.5) * q.a;
        if (a <= 0) continue;
        const o = (y * SIZE + x) * 3;
        for (let i = 0; i < 3; i++) buf[o + i] = buf[o + i] * (1 - a) + col[i] * a;
      }
  }
  return encodePng(SIZE, SIZE, buf);
}

// ---------- generation ----------
function writeJson(outDir, rel, data) {
  const p = join(outDir, rel);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, JSON.stringify(data, null, 2) + '\n');
}

export function generate(outDir) {
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(join(outDir, 'images'), { recursive: true });

  const products = CATALOG.map(([title, brand, price, rating, stock, kind], i) => {
    const id = i + 1;
    const count = id % 2 === 0 ? 2 : 1;
    const images = [];
    for (let v = 0; v < count; v++) {
      const name = `${id}-${v + 1}.png`;
      writeFileSync(join(outDir, 'images', name), renderImage(id, v, kind));
      images.push(`${BASE_URL}images/${name}`);
    }
    return { id, title, brand, price, currency: 'EUR', rating, stock, images, seller: sellerOf(brand) };
  });

  for (const p of products) writeJson(outDir, `products/${p.id}.json`, p);

  for (let page = 1; page <= 3; page++) {
    const slice = products.slice((page - 1) * 10, page * 10).map((p) => ({
      id: p.id, title: p.title, brand: p.brand, price: p.price,
      currency: p.currency, rating: p.rating, thumbnail: p.images[0],
    }));
    writeJson(outDir, `products/page-${page}.json`, { page, products: slice });
  }

  writeJson(outDir, 'user/me.json', {
    id: 'usr-1001', name: 'Alex Martin', email: 'alex@example.com',
    avatar: null, memberSince: '2024-03-12', city: 'Lyon',
  });

  const byId = new Map(products.map((p) => [p.id, p]));
  const line = (productId, quantity) => ({ productId, quantity, unitPrice: byId.get(productId).price });
  const order = (id, date, status, lines) => ({
    id, date, status, currency: 'EUR', items: lines,
    total: Math.round(lines.reduce((sum, l) => sum + l.quantity * l.unitPrice, 0) * 100) / 100,
  });
  writeJson(outDir, 'sync.json', { ok: true });
  writeJson(outDir, 'orders.json', [
    order('ord-5001', '2026-10-04', 'DELIVERED', [line(1, 1)]),
    order('ord-5002', '2026-11-18', 'SHIPPED', [line(9, 1), line(14, 2)]),
    order('ord-5003', '2026-11-29', 'PROCESSING', [line(24, 1)]),
  ]);

  for (const p of products) {
    const ids = [];
    for (let k = 1; ids.length < 4; k++) {
      const cand = ((p.id - 1 + k * 7) % 30) + 1;
      if (cand !== p.id && !ids.includes(cand)) ids.push(cand);
    }
    writeJson(outDir, `recommendations/${p.id}.json`, { productId: p.id, productIds: ids });
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const out = process.argv[2] ? resolve(process.argv[2]) : join(dirname(fileURLToPath(import.meta.url)), 'dist');
  generate(out);
  console.log(`API generated in ${out}`);
}
