const test = require('node:test'); const assert = require('node:assert'); const fs = require('fs'); const path = require('path');
const D = 'work/juta-daco/'; const pages = ['index', 'services', 'projects'];
const read = f => fs.readFileSync(D + f, 'utf8');
test('redesign pages exist, are noindex and say they are a proposal', () => {
  for (const p of pages) { const t = read(p + '.html'); assert.match(t, /name="robots" content="noindex, nofollow"/); assert.match(t, /Redesign proposal/); assert.match(t, /not the company(&rsquo;|')s live website/); }
});
test('pages send nothing: no forms, no fetch, no XHR', () => {
  for (const f of [...pages.map(p => p + '.html'), 'jd.js']) { const t = read(f); assert.doesNotMatch(t, /<form|fetch\(|XMLHttpRequest|sendBeacon/i, f); }
});
test('every local href/src resolves to a file', () => {
  for (const p of pages) for (const m of read(p + '.html').matchAll(/(?:href|src)="([^"#?]+)/g)) { const h = m[1]; if (/^(https?:|mailto:|tel:)/.test(h)) continue; assert.ok(fs.existsSync(path.normalize(D + h)), p + ' -> ' + h); }
});
test('every image has alt text and dimensions (decorative thumbs may have empty alt)', () => {
  for (const p of pages) for (const m of read(p + '.html').matchAll(/<img\b[^>]*>/g)) { assert.match(m[0], /\balt="/); assert.match(m[0], /\bwidth="\d+"/); assert.match(m[0], /\bheight="\d+"/); }
});
test('client contact details match the live site and no unverified claims were carried over', () => {
  const t = read('index.html');
  for (const x of ['mabasojuta@gmail.com', '+27717426995', '+27670260642', '2018/242354/07']) assert.ok(t.includes(x), x);
  assert.doesNotMatch(t, /James Moyo|testimonial/i);
  assert.doesNotMatch(t, /\b86\b|13 years|years of experience/i);
});
test('all seven client services appear on the services page with their own anchors', () => {
  const t = read('services.html'); for (const id of ['paving', 'tiling', 'painting', 'building', 'ceilings', 'waterproofing', 'interiors']) assert.ok(t.includes('id="' + id + '"'), id);
});
test('fonts are self-hosted with licence files and no third-party font or script hosts are used', () => {
  for (const f of ['Anton-Regular.woff', 'Inter-Regular.woff', 'Inter-SemiBold.woff', 'Inter-Bold.woff', 'OFL-Anton.txt', 'Inter-LICENSE.txt']) assert.ok(fs.existsSync(D + 'fonts/' + f), f);
  const css = read('jd.css'); assert.doesNotMatch(css, /fonts\.googleapis|@import url\(http/);
  for (const p of pages) assert.doesNotMatch(read(p + '.html'), /<script[^>]+src="https?:/);
});
test('stylesheet keeps square corners and honours reduced motion', () => {
  const css = read('jd.css'); assert.doesNotMatch(css, /border-radius:\s*[1-9]/); assert.match(css, /prefers-reduced-motion:reduce/); assert.match(css, /:focus-visible/);
});
test('the delivered-project count is unchanged by the redesign (it is a proposal under construction.html)', () => {
  const P = JSON.parse(fs.readFileSync('data/portfolio.json', 'utf8')); assert.strictEqual(P.delivered.length, 4); assert.ok(P.delivered.includes('construction'));
  const c = fs.readFileSync('work/projects/construction.html', 'utf8'); assert.match(c, /Redesign proposal/); assert.match(c, /href="\.\.\/juta-daco\/"/);
});
