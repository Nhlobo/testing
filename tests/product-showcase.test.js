'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const data = JSON.parse(fs.readFileSync('work/data/products.json', 'utf8'));
const SLUGS = ['ai-automation-platform', 'erp-operations-platform', 'security-digital-trust-platform', 'business-intelligence-platform', 'industrial-supply-chain-platform', 'fintech-payment-platform', 'healthcare-administration-platform', 'agriculture-energy-infrastructure-platform'];
function webpSize(file) {
  const b = fs.readFileSync(file); assert.equal(b.toString('ascii', 8, 12), 'WEBP', file);
  const k = b.toString('ascii', 12, 16);
  if (k === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (k === 'VP8L') { const v = b.readUInt32LE(21); return [(v & 0x3fff) + 1, ((v >> 14) & 0x3fff) + 1]; }
  return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
}

test('all eight products exist with their slugs and remain concepts with no links', () => {
  assert.deepEqual(data.products.map(p => p.slug), SLUGS);
  for (const p of data.products) {
    assert.equal(p.status, 'concept', p.slug);
    assert.deepEqual(Object.values(p.links), [null, null, null, null, null], p.slug);
  }
});
test('no product or work page embeds an application or links to a preview route', () => {
  const files = ['work/index.html', ...SLUGS.flatMap(s => [`work/products/${s}.html`, `work/products/${s}-docs.html`])];
  for (const f of files) {
    const t = fs.readFileSync(f, 'utf8');
    assert.doesNotMatch(t, /<iframe[^>]*preview/i, f);
    assert.doesNotMatch(t, /products\/preview|href="preview\//, f);
    assert.doesNotMatch(t, /interactive preview|open the preview|try it in the preview|implemented preview/i, f);
  }
  assert.ok(!fs.existsSync('work/products/preview'));
});
test('product pages label the screens as a concept with synthetic data and invent no live claims', () => {
  for (const s of SLUGS) {
    const t = fs.readFileSync(`work/products/${s}.html`, 'utf8');
    assert.match(t, /Product design concept\./, s); assert.match(t, /Not a deployed application/, s);
    assert.doesNotMatch(t, /View Solution|Launch|Try the demo|status-live|Live demonstration/, s);
  }
});
test('every product has three desktop screens and a phone screen with real high-resolution files', () => {
  for (const p of data.products) {
    const d = p.screenshots.filter(s => s.desktop), m = p.screenshots.filter(s => s.mobile);
    assert.equal(d.length, 3, p.slug); assert.equal(m.length, 1, p.slug);
    for (const s of d) {
      assert.deepEqual(webpSize(s.desktop['1280']), [1280, 800], s.desktop['1280']);
      assert.deepEqual(webpSize(s.desktop['2560']), [2560, 1600], s.desktop['2560']);
      assert.deepEqual(webpSize(s.desktop.master), [4320, 2700], s.desktop.master);
      assert.ok(fs.statSync(s.desktop['2560']).size > 30000, 'not empty: ' + s.desktop['2560']);
      assert.ok(s.alt && s.caption && s.title);
    }
    const mb = m[0].mobile; assert.deepEqual(webpSize(mb['780']), [mb.width, mb.height]); assert.deepEqual(webpSize(mb['1170'])[0], 1170);
  }
});
test('pages reference each screen with srcset, sizes, alt and dimensions matching the files', () => {
  for (const p of data.products) {
    const t = fs.readFileSync(`work/products/${p.slug}.html`, 'utf8');
    for (const s of p.screenshots) {
      const x = s.desktop || s.mobile, def = s.desktop ? s.desktop['2560'] : s.mobile['780'];
      const m = t.match(new RegExp('<img [^>]*src="\\.\\./\\.\\./' + def.replace(/\./g, '\\.') + '"[^>]*>')); assert.ok(m, p.slug + ' ' + def);
      assert.match(m[0], /srcset="/); assert.match(m[0], /sizes="/); assert.match(m[0], /alt="[^"]+"/);
      const [w, h] = webpSize(def); assert.ok(m[0].includes(`width="${w}"`) && m[0].includes(`height="${h}"`), def);
    }
    assert.match(t, /assets\/js\/showcase\.js/, p.slug);
  }
});
test('design-concept sources are not linked from the public pages and are disallowed for crawlers', () => {
  const robots = fs.readFileSync('robots.txt', 'utf8'); assert.match(robots, /Disallow: \/design-concepts\//);
  for (const f of ['work/index.html', 'index.html', ...SLUGS.map(s => `work/products/${s}.html`)]) assert.doesNotMatch(fs.readFileSync(f, 'utf8'), /design-concepts/, f);
  for (const s of SLUGS) assert.match(fs.readFileSync(`design-concepts/pages/${s}.html`, 'utf8'), /noindex/);
});
test('the Business Intelligence regions view renders without a selected region', () => {
  const t = fs.readFileSync('design-concepts/pv/bi.js', 'utf8');
  assert.match(t, /var sel0 = /); assert.doesNotMatch(t, /\.filter\(function \(r\) \{ return r\.id === S\.branch; \}\)\[0\]\.rev/);
});
test('showcase tabs script implements the keyboard pattern', () => {
  const t = fs.readFileSync('assets/js/showcase.js', 'utf8');
  for (const k of ['ArrowRight', 'ArrowLeft', 'Home', 'End']) assert.ok(t.includes(k), k);
});
