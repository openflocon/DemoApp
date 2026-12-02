import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { generate } from './generate.mjs';

const BASE = 'https://openflocon.github.io/DemoApp/api/dist/';
const out = mkdtempSync(join(tmpdir(), 'flocon-api-'));
generate(out);
const readJson = (p) => JSON.parse(readFileSync(join(out, p), 'utf8'));
const productFiles = () => readdirSync(join(out, 'products')).filter((f) => /^\d+\.json$/.test(f));

test('assertThirtyProducts', () => {
  assert.equal(productFiles().length, 30);
  for (const n of [1, 2, 3]) {
    const page = readJson(`products/page-${n}.json`);
    assert.equal(page.page, n);
    assert.equal(page.products.length, 10);
  }
});

test('assertNullPriceOnlyOnProduct27', () => {
  const nulls = productFiles().filter((f) => readJson(`products/${f}`).price === null);
  assert.deepEqual(nulls, ['27.json']);
  const summaries = [1, 2, 3].flatMap((n) => readJson(`products/page-${n}.json`).products);
  const nullSummaries = summaries.filter((p) => p.price === null).map((p) => p.id);
  assert.deepEqual(nullSummaries, [27]);
  assert.equal(readJson('products/27.json').title, 'Aurora Lamp');
});

test('product shape, images and extra endpoints', () => {
  const p = readJson('products/1.json');
  for (const k of ['id', 'title', 'brand', 'price', 'currency', 'rating', 'stock', 'images', 'seller'])
    assert.ok(k in p, k);
  assert.equal(p.currency, 'EUR');
  assert.ok(p.seller.id && p.seller.name);
  for (const f of productFiles()) {
    const prod = readJson(`products/${f}`);
    assert.ok(prod.images.length >= 1);
    for (const url of prod.images) {
      assert.ok(url.startsWith(BASE + 'images/'));
      assert.ok(existsSync(join(out, url.slice(BASE.length))), url);
    }
  }
  assert.ok(readJson('user/me.json').email);
  for (const n of [1, 2, 3])
    for (const s of readJson(`products/page-${n}.json`).products) {
      assert.equal(s.thumbnail, `${BASE}images/${s.id}-thumb.jpg`);
      assert.ok(existsSync(join(out, 'images', `${s.id}-thumb.jpg`)), s.thumbnail);
      assert.deepEqual(readJson(`products/${s.id}.json`).images, [`${BASE}images/${s.id}.jpg`]);
    }
  const files = readdirSync(join(out, 'images'));
  assert.equal(files.length, 60);
  assert.ok(files.every((f) => f.endsWith('.jpg')), 'only JPEG images in dist');
  assert.ok(!files.some((f) => f.endsWith('.png')));
  assert.ok(existsSync(join(out, 'sync.json')));
  assert.equal(readJson('orders.json').length ?? readJson('orders.json').orders.length, 3);
  for (let i = 1; i <= 30; i++) assert.equal(readJson(`recommendations/${i}.json`).productIds.length, 4);
});

test('assertOrderTotalsMatchCatalog', () => {
  const orders = readJson('orders.json');
  assert.equal(orders.length, 3);
  for (const o of orders) {
    let sum = 0;
    for (const l of o.items) {
      const price = readJson(`products/${l.productId}.json`).price;
      assert.notEqual(price, null);
      assert.equal(l.unitPrice, price);
      sum += l.quantity * price;
    }
    assert.equal(o.total, Math.round(sum * 100) / 100, o.id);
  }
});

test('brands are coherent and sellers follow one scheme', () => {
  const prods = productFiles().map((f) => readJson(`products/${f}`));
  const sellerByBrand = new Map();
  for (const p of prods) {
    assert.equal(p.seller.name, `${p.brand} Official`);
    assert.equal(sellerByBrand.get(p.brand) ?? p.seller.id, p.seller.id);
    sellerByBrand.set(p.brand, p.seller.id);
  }
  const lighting = prods.filter((p) => p.brand === 'Lumio').map((p) => p.id);
  assert.deepEqual(lighting, [17, 27, 28]);
});
