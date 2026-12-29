const test = require('node:test'); const assert = require('node:assert'); const fs = require('fs');
const read = f => fs.readFileSync(f, 'utf8');
const work = read('work/index.html'), home = read('index.html'), about = read('about/index.html'), sm = read('sitemap.xml');
function section(id) { const i = work.indexOf('id="' + id + '"'); assert.ok(i > 0, id); const j = work.indexOf('<section', i); return work.slice(i, j > 0 ? j : undefined); }
const cards = h => [...h.matchAll(/<a class="wk-card[^"]*" href="([^"]+)"/g)].map(m => m[1]);
const delivered = cards(section('delivered')), products = cards(section('solutions')), concepts = cards(section('concepts'));
const words = { 4: 'four', 8: 'eight', 14: 'fourteen' };
test('inventory classes have the owner-approved sizes', () => {
  assert.deepStrictEqual(delivered.slice().sort(), ['projects/construction.html', 'projects/crime-solution.html', 'projects/kutlwano-associate.html', 'projects/madya-swa-nyuku.html']);
  assert.strictEqual(products.length, 8); assert.strictEqual(concepts.length, 14);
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
  assert.strictEqual(+get(/Delivered projects/)[0], delivered.length);
  assert.strictEqual(+get(/Product showcases/)[0], products.length);
  assert.strictEqual(+get(/Concept showcases/)[0], concepts.length);
  const c = [...home.matchAll(/data-counter="(\d+)"[^>]*>(\d+)</g)]; c.forEach(m => assert.strictEqual(m[1], m[2], 'counter text matches its target'));
  assert.doesNotMatch(home, /Portfolio entries/);
});
test('homepage selected-work list links to delivered work only and says 4', () => {
  assert.match(home, /All 4 delivered projects/); assert.doesNotMatch(home, /All 18 case studies/);
});
test('homepage shows all four delivered projects', () => { for (const h of delivered) assert.ok(home.includes('work/' + h), h); });
test('About page wording matches', () => { assert.ok(about.includes(words[delivered.length] + ' delivered projects')); assert.ok(about.includes(words[products.length] + ' company product showcases')); assert.ok(about.includes(words[concepts.length] + ' concept showcases')); });
test('case-study pages = delivered + concepts (redirect stub excluded)', () => {
  const pages = fs.readdirSync('work/projects').filter(f => f.endsWith('.html') && !/http-equiv="refresh"/i.test(read('work/projects/' + f)));
  assert.strictEqual(pages.length, delivered.length + concepts.length);
});
test('Madya and the field-service concept stay separate', () => {
  assert.ok(delivered.includes('projects/madya-swa-nyuku.html')); assert.ok(concepts.includes('projects/field-service-platform.html')); assert.ok(!delivered.includes('projects/field-service-platform.html'));
});
