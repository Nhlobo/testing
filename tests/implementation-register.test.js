const test = require('node:test'); const assert = require('node:assert'); const fs = require('fs');
const reg = JSON.parse(fs.readFileSync('docs/implementation-register.json', 'utf8'));
const md = fs.readFileSync('docs/implementation-register.md', 'utf8');
const STATUS = ['planned', 'design', 'in development', 'tested', 'complete'];
const NEW = ['website', 'webapp', 'mobile', 'enterprise'];
test('register has the seven required sections', () => { for (const k of ['delivered', 'products', 'concepts', ...NEW]) assert.ok(Array.isArray(reg[k]) && reg[k].length, k); });
test('existing sections match the live inventory sizes', () => { const P = JSON.parse(fs.readFileSync('data/portfolio.json', 'utf8')); assert.strictEqual(reg.delivered.length, P.delivered.length); assert.strictEqual(reg.products.length, P.products.length); assert.strictEqual(reg.concepts.length, P.concepts.length); });
test('every item has all required fields and a valid status', () => {
  for (const k of Object.keys(reg)) for (const i of reg[k]) { for (const f of ['name', 'purpose', 'category', 'users', 'route', 'design', 'level', 'status']) assert.ok(i[f], k + ': ' + i.name + ' missing ' + f); assert.ok(STATUS.includes(i.status), i.name + ' status'); }
});
test('names and routes are unique across the whole register', () => {
  const all = Object.values(reg).flat(); const n = all.map(i => i.name.toLowerCase()), r = all.map(i => i.route); assert.strictEqual(new Set(n).size, n.length); assert.strictEqual(new Set(r).size, r.length);
});
test('existing routes point at files that exist', () => { for (const k of ['delivered', 'products', 'concepts']) for (const i of reg[k]) { const p = i.route.split(' ')[0].replace(/^\//, ''); assert.ok(fs.existsSync(p), p); } });
test('new items are planned, have their own route, and do not clash with existing pages', () => {
  for (const k of NEW) for (const i of reg[k]) { assert.strictEqual(i.status, 'planned', i.name); assert.match(i.route, /^\/work\/(showcases|apps|mobile|enterprise)\/[a-z0-9-]+\/$/); assert.ok(!fs.existsSync(i.route.slice(1)), 'already exists: ' + i.route); }
});
test('no planned route is linked from the public site yet (no dead links)', () => {
  const pages = ['index.html', 'work/index.html', 'sitemap.xml'].map(f => fs.readFileSync(f, 'utf8')).join('');
  for (const k of NEW) for (const i of reg[k]) assert.ok(!pages.includes(i.route), i.route);
});
test('markdown register lists every item name', () => { for (const k of Object.keys(reg)) for (const i of reg[k]) assert.ok(md.includes(i.name), i.name); });
test('catalogue entries carry all 15 required fields', () => {
  const c = fs.readFileSync('docs/design-catalogue.md', 'utf8'); const entries = c.split(/\n### /).slice(1);
  assert.strictEqual(entries.length, NEW.reduce((s, k) => s + reg[k].length, 0));
  for (const e of entries) for (const f of ['Category and name', 'Audience', 'Business problem solved', 'Customer and user journey', 'Main pages and screens', 'Essential functionality', 'Possible integrations', 'Potential revenue model', 'South African relevance', 'Global relevance', 'Established competitors', 'Difficulty and requirements', 'Suggested visual identity', 'Website, app or system', 'Why Mapengo should consider it']) assert.ok(e.includes('**' + f + ':**'), e.split('\n')[0] + ' ' + f);
});
