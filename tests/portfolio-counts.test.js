const test = require('node:test'); const assert = require('node:assert'); const fs = require('fs');
const read = f => fs.readFileSync(f, 'utf8');
const work = read('work/index.html'), home = read('index.html'), about = read('about/index.html'), sm = read('sitemap.xml');
function section(id) { const i = work.indexOf('id="' + id + '"'); assert.ok(i > 0, id); const j = work.indexOf('<section', i); return work.slice(i, j > 0 ? j : undefined); }
const cards = h => [...h.matchAll(/<a class="wk-card[^"]*" href="([^"]+)"/g)].map(m => m[1]);
const delivered = cards(section('delivered')), products = cards(section('solutions')), concepts = cards(section('concepts'));
const SOT = JSON.parse(read('data/portfolio.json')); const norm = (list, pre) => list.map(x => pre + x + '.html');
const words = { 4: 'four', 8: 'eight', 13: 'thirteen' };
test('inventory classes have the owner-approved sizes', () => {
  assert.deepStrictEqual(delivered.slice().sort(), ['projects/construction.html', 'projects/crime-solution.html', 'projects/kutlwano-associate.html', 'projects/madya-swa-nyuku.html']);
  assert.strictEqual(products.length, 8); assert.strictEqual(concepts.length, 13);
  assert.deepStrictEqual(delivered.slice().sort(), SOT.delivered.map(x => 'projects/' + x + '.html').sort(), 'Work page delivered = data/portfolio.json');
  assert.deepStrictEqual(concepts.slice().sort(), SOT.concepts.map(x => 'projects/' + x + '.html').sort(), 'Work page concepts = data/portfolio.json');
  assert.strictEqual(products.length, SOT.products.length);
});
test('no page appears in two classes', () => { const all = [...delivered, ...products, ...concepts]; assert.strictEqual(new Set(all).size, all.length); });
test('every linked page exists and is in the sitemap', () => {
  for (const h of [...delivered, ...products, ...concepts]) { assert.ok(fs.existsSync('work/' + h), h); assert.ok(sm.includes('/work/' + h), 'sitemap ' + h); }
});
test('Work page facts match the cards', () => {
  const f = k => (work.match(new RegExp('<dt>' + k + '</dt><dd>(\\d+)'))||[])[1];
  assert.strictEqual(+f('Delivered work'), delivered.length); assert.strictEqual(+f('Company products'), products.length); assert.strictEqual(+f('Concept showcases'), concepts.length);
});
test('homepage counters match the Work page and their labels', () => {
  const stats = [...home.matchAll(/<span class="mx-stat-num"><span[^>]*>(\w+)<\/span><\/span>\s*<span class="mx-stat-label">([^<]*)/g)].map(m => [m[1], m[2]]);
  const get = re => stats.find(s => re.test(s[1])); 
  assert.strictEqual(+get(/Delivered systems and websites/)[0], delivered.length);
  assert.strictEqual(+get(/Product showcases/)[0], products.length);
  assert.strictEqual(+get(/Concept showcases/)[0], concepts.length);
  const c = [...home.matchAll(/data-counter="(\d+)"[^>]*>(\d+)</g)]; c.forEach(m => assert.strictEqual(m[1], m[2], 'counter text matches its target'));
  assert.doesNotMatch(home, /Portfolio entries/);
});
test('homepage selected-work list links to delivered work only and says 4', () => {
  assert.match(home, /All 4 delivered systems and websites/); assert.doesNotMatch(home, /All 18 case studies/);
});
test('homepage shows all four delivered systems and websites', () => { for (const h of delivered) assert.ok(home.includes('work/' + h), h); });
test('About page wording matches', () => { assert.ok(about.includes(words[delivered.length] + ' delivered systems and websites')); assert.ok(about.includes(words[products.length] + ' company product showcases')); assert.ok(about.includes(words[concepts.length] + ' concept showcases')); });
test('case-study pages = delivered + concepts (redirect stub excluded)', () => {
  const pages = fs.readdirSync('work/projects').filter(f => f.endsWith('.html') && !/http-equiv="refresh"/i.test(read('work/projects/' + f)));
  assert.strictEqual(pages.length, delivered.length + concepts.length);
});
test('Madya and the field-service concept stay separate', () => {
  assert.ok(delivered.includes('projects/madya-swa-nyuku.html')); assert.ok(concepts.includes('projects/field-service-platform.html')); assert.ok(!delivered.includes('projects/field-service-platform.html'));
});

test('rejected salon concept is gone everywhere public', () => {
  assert.ok(!fs.existsSync('work/salon')); assert.ok(!fs.existsSync('work/projects/luxury-salon.html'));
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.name.startsWith('.') || ['node_modules','docs','tests','tools','data'].includes(e.name) ? [] : e.isDirectory() ? walk(d + '/' + e.name) : [d + '/' + e.name]);
  for (const f of walk('.').filter(f => /\.(html|js|css|xml|json|webmanifest)$/.test(f))) { const t = read(f); assert.doesNotMatch(t, /luxury-salon|work\/salon|Velour|sl-demo|SalonRules/, f); }
  assert.doesNotMatch(read('sw.js'), /salon/i);
});
