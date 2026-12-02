// Static demo API generator for "Flocon Shop". Deterministic, zero dependencies.
// Usage: node api/generate.mjs [outDir]   (default: api/dist)
import { mkdirSync, writeFileSync, rmSync, copyFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const BASE_URL = 'https://openflocon.github.io/DemoApp/api/dist/';

// [title, brand, price (EUR), rating, stock]
// One brand per product category; one seller ("<Brand> Official") per brand.
const CATALOG = [
  ['Nova ANC Headphones', 'Soniq', 129.9, 4.5, 42],
  ['Pulse Mini Speaker', 'Soniq', 59.0, 4.2, 120],
  ['Drift Air Earbuds', 'Soniq', 89.9, 4.4, 75],
  ['Orbit S2 Watch', 'Chronex', 199.0, 4.1, 33],
  ['Fit Loop Band', 'Chronex', 49.9, 3.9, 210],
  ['Slate 10 Tablet', 'Tabula', 329.0, 4.3, 18],
  ['Page Light E-Reader', 'Tabula', 119.0, 4.6, 60],
  ['Kairo Mechanical Keyboard', 'Keyra', 99.0, 4.7, 54],
  ['Glide Pro Mouse', 'Keyra', 45.5, 4.3, 140],
  ['Nexus 7 USB-C Hub', 'Keyra', 39.9, 4.0, 300],
  ['Clarity 4K Webcam', 'Optia', 109.0, 4.2, 28],
  ['Echo Studio Microphone', 'Optia', 149.0, 4.6, 22],
  ['Vista 27" Monitor', 'Optia', 279.0, 4.4, 15],
  ['Volt 65W Charger', 'Voltaic', 34.9, 4.5, 400],
  ['Reserve 20K Power Bank', 'Voltaic', 44.0, 4.3, 180],
  ['Spark Smart Plug', 'Hexa Home', 19.9, 4.0, 500],
  ['Prism RGB Bulb', 'Lumio', 14.9, 4.1, 350],
  ['Zen Thermostat', 'Hexa Home', 89.0, 4.4, 47],
  ['Cocoon Indoor Camera', 'Hexa Home', 59.9, 4.2, 95],
  ['Nimbus Robot Vacuum', 'Hexa Home', 249.0, 4.5, 20],
  ['Breeze Air Purifier', 'Aeris', 159.0, 4.3, 36],
  ['Mist Humidifier', 'Aeris', 54.9, 4.0, 88],
  ['Calm Tower Fan', 'Aeris', 79.0, 4.1, 64],
  ['Barista One Coffee Maker', 'Fornelo', 139.0, 4.6, 29],
  ['Ember Kettle', 'Fornelo', 49.0, 4.2, 110],
  ['Whirlwind Blender', 'Fornelo', 69.9, 4.4, 70],
  ['Aurora Lamp', 'Lumio', null, 4.8, 12], // controlled anomaly: null price
  ['Halo Desk Lamp', 'Lumio', 64.0, 4.3, 52],
  ['Wall Sound Frame', 'Soniq', 189.0, 4.0, 14],
  ['Dock 3-in-1 Charging Station', 'Voltaic', 79.9, 4.5, 66],
];

const PHOTOS_DIR = join(dirname(fileURLToPath(import.meta.url)), 'photos'); // pre-rendered {id}.jpg (1024px) and {id}-thumb.jpg (400px)
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const sellerOf = (brand) => ({ id: `sel-${slug(brand)}`, name: `${brand} Official` });

// ---------- generation ----------
function writeJson(outDir, rel, data) {
  const p = join(outDir, rel);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, JSON.stringify(data, null, 2) + '\n');
}

export function generate(outDir) {
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(join(outDir, 'images'), { recursive: true });

  const products = CATALOG.map(([title, brand, price, rating, stock], i) => {
    const id = i + 1;
    for (const name of [`${id}.jpg`, `${id}-thumb.jpg`])
      copyFileSync(join(PHOTOS_DIR, name), join(outDir, 'images', name));
    const images = [`${BASE_URL}images/${id}.jpg`];
    const thumbnail = `${BASE_URL}images/${id}-thumb.jpg`;
    return { id, title, brand, price, currency: 'EUR', rating, stock, images, seller: sellerOf(brand), thumbnail };
  });

  for (const { thumbnail, ...detail } of products) writeJson(outDir, `products/${detail.id}.json`, detail);

  for (let page = 1; page <= 3; page++) {
    const slice = products.slice((page - 1) * 10, page * 10).map((p) => ({
      id: p.id, title: p.title, brand: p.brand, price: p.price,
      currency: p.currency, rating: p.rating, thumbnail: p.thumbnail,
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
