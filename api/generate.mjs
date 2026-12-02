// Static demo API generator for "Flocon Shop". Deterministic, zero dependencies.
// Usage: node api/generate.mjs [outDir]   (default: api/dist)
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const BASE_URL = 'https://openflocon.github.io/DemoApp/api/dist/';

// [title, brand, price (EUR), rating, stock, seller index]
const CATALOG = [
  ['Casque Nova ANC', 'Soniq', 129.9, 4.5, 42, 0],
  ['Enceinte Pulse Mini', 'Soniq', 59.0, 4.2, 120, 0],
  ['Écouteurs Drift Air', 'Soniq', 89.9, 4.4, 75, 0],
  ['Montre Orbit S2', 'Chronex', 199.0, 4.1, 33, 1],
  ['Bracelet Fit Loop', 'Chronex', 49.9, 3.9, 210, 1],
  ['Tablette Slate 10', 'Lumio', 329.0, 4.3, 18, 2],
  ['Liseuse Page Light', 'Lumio', 119.0, 4.6, 60, 2],
  ['Clavier Mécanique Kairo', 'Keyra', 99.0, 4.7, 54, 3],
  ['Souris Glide Pro', 'Keyra', 45.5, 4.3, 140, 3],
  ['Hub USB-C Nexus 7', 'Keyra', 39.9, 4.0, 300, 3],
  ['Webcam Clarity 4K', 'Optia', 109.0, 4.2, 28, 4],
  ['Micro Studio Echo', 'Optia', 149.0, 4.6, 22, 4],
  ['Écran Vista 27"', 'Optia', 279.0, 4.4, 15, 4],
  ['Chargeur Volt 65W', 'Voltaic', 34.9, 4.5, 400, 5],
  ['Batterie Reserve 20K', 'Voltaic', 44.0, 4.3, 180, 5],
  ['Prise Connectée Spark', 'Voltaic', 19.9, 4.0, 500, 5],
  ['Ampoule Prisme RGB', 'Hexa Home', 14.9, 4.1, 350, 6],
  ['Thermostat Zen', 'Hexa Home', 89.0, 4.4, 47, 6],
  ['Caméra Cocon Indoor', 'Hexa Home', 59.9, 4.2, 95, 6],
  ['Aspirateur Robot Nimbus', 'Hexa Home', 249.0, 4.5, 20, 6],
  ['Purificateur Brise', 'Aeris', 159.0, 4.3, 36, 7],
  ['Humidificateur Brume', 'Aeris', 54.9, 4.0, 88, 7],
  ['Ventilateur Tour Calme', 'Aeris', 79.0, 4.1, 64, 7],
  ['Cafetière Barista One', 'Fornelo', 139.0, 4.6, 29, 8],
  ['Bouilloire Ember', 'Fornelo', 49.0, 4.2, 110, 8],
  ['Blender Tourbillon', 'Fornelo', 69.9, 4.4, 70, 8],
  ['Aurora Lamp', 'Lumio', null, 4.8, 12, 2], // anomalie maîtrisée : prix nul
  ['Lampe Bureau Halo', 'Lumio', 64.0, 4.3, 52, 2],
  ['Enceinte Murale Cadre', 'Soniq', 189.0, 4.0, 14, 0],
  ['Station Charge Dock 3-en-1', 'Voltaic', 79.9, 4.5, 66, 5],
];

const SELLERS = [
  { id: 'sel-1', name: 'Soniq Store' },
  { id: 'sel-2', name: 'Chronex Officiel' },
  { id: 'sel-3', name: 'Lumio Direct' },
  { id: 'sel-4', name: 'Keyra Shop' },
  { id: 'sel-5', name: 'Optia Pro' },
  { id: 'sel-6', name: 'Voltaic' },
  { id: 'sel-7', name: 'Hexa Home' },
  { id: 'sel-8', name: 'Aeris Maison' },
  { id: 'sel-9', name: 'Fornelo Cuisine' },
];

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

// ---------- abstract product visuals ----------
function hsl(h, s, l) {
  h = ((h % 360) + 360) % 360;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => {
    const k = (n + h / 30) % 12;
    return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  return [f(0), f(8), f(4)].map((v) => Math.round(v * 255));
}
const SIZE = 600;
function renderImage(id, variant) {
  const hue = (id * 47 + variant * 140) % 360;
  const c1 = hsl(hue, 0.75, 0.62);
  const c2 = hsl(hue + 60, 0.7, 0.35);
  const accent = hsl(hue + 180, 0.8, 0.9);
  const shape = (id + variant) % 3; // 0 circle, 1 rounded square, 2 ring
  const buf = Buffer.alloc(SIZE * SIZE * 3);
  const cx = SIZE / 2, cy = SIZE / 2, r = 170;
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const t = (x + y) / (2 * SIZE);
      let px = [0, 1, 2].map((i) => c1[i] + (c2[i] - c1[i]) * t);
      const dx = x - cx, dy = y - cy;
      let inside = false;
      if (shape === 0) inside = dx * dx + dy * dy < r * r;
      else if (shape === 1) inside = Math.abs(dx) < r && Math.abs(dy) < r && (Math.abs(dx) < r - 40 || Math.abs(dy) < r - 40 || (Math.abs(dx) - r + 40) ** 2 + (Math.abs(dy) - r + 40) ** 2 < 1600);
      else { const d = Math.sqrt(dx * dx + dy * dy); inside = d < r && d > r - 55; }
      if (inside) px = [0, 1, 2].map((i) => px[i] * 0.25 + accent[i] * 0.75);
      const o = (y * SIZE + x) * 3;
      buf[o] = px[0]; buf[o + 1] = px[1]; buf[o + 2] = px[2];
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

  const products = CATALOG.map(([title, brand, price, rating, stock, sellerIdx], i) => {
    const id = i + 1;
    const count = id % 2 === 0 ? 2 : 1;
    const images = [];
    for (let v = 0; v < count; v++) {
      const name = `${id}-${v + 1}.png`;
      writeFileSync(join(outDir, 'images', name), renderImage(id, v));
      images.push(`${BASE_URL}images/${name}`);
    }
    return { id, title, brand, price, currency: 'EUR', rating, stock, images, seller: SELLERS[sellerIdx] };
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

  writeJson(outDir, 'orders.json', [
    { id: 'ord-5001', date: '2026-10-04', status: 'DELIVERED', total: 129.9, currency: 'EUR', productIds: [1] },
    { id: 'ord-5002', date: '2026-11-18', status: 'SHIPPED', total: 94.4, currency: 'EUR', productIds: [9, 14] },
    { id: 'ord-5003', date: '2026-11-29', status: 'PROCESSING', total: 139.0, currency: 'EUR', productIds: [24] },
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
