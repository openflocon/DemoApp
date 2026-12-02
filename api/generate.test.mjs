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
  assert.equal(readJson('orders.json').length ?? readJson('orders.json').orders.length, 3);
  for (let i = 1; i <= 30; i++) assert.equal(readJson(`recommendations/${i}.json`).productIds.length, 4);
});
