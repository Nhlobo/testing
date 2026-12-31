// Pest Control (Madya Swa Nyuku) must stay distinct from the field-service concept, and the public demo must stay honest.
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const demo = ['index', 'about', 'contact', 'pricing', 'privacy-policy', 'terms'].map(n => 'work/madya-swa-nyuku/' + n + '.html');

test('the Work page links the Pest Control case study as delivered work and the concept under its own URL', () => {
  const w = read('work/index.html');
  const del = w.slice(w.indexOf('id="delivered"'), w.indexOf('products:start'));
  assert.ok(del.includes('projects/madya-swa-nyuku.html'), 'Madya missing from delivered section');
  assert.ok(!del.includes('field-service-platform'), 'concept must not sit in delivered work');
  assert.ok(w.includes('projects/field-service-platform.html'));
  assert.ok(!/href="projects\/pest-control\.html"/.test(w), 'Work page still links the old URL');
  assert.match(w, /4 systems and websites/);
});
test('homepage, sitemap and case-study metadata agree', () => {
  assert.ok(read('index.html').includes('work/projects/madya-swa-nyuku.html'));
  assert.match(read('index.html'), /All 4 delivered systems and websites/);
  const sm = read('sitemap.xml');
  assert.ok(sm.includes('/work/projects/madya-swa-nyuku.html') && sm.includes('/work/projects/field-service-platform.html'));
  assert.ok(!sm.includes('/projects/pest-control.html'), 'old URL must not be in the sitemap');
  const p = read('work/projects/madya-swa-nyuku.html');
  assert.ok(p.includes('rel="canonical" href="https://www.mapengoinnovations.co.za/work/projects/madya-swa-nyuku.html"'));
  assert.ok(/<meta name="description"/.test(p));
});
test('the old pest-control.html URL still works and points at the concept, not the client project', () => {
  const s = read('work/projects/pest-control.html');
  assert.ok(s.includes('http-equiv="refresh"') && s.includes('field-service-platform.html') && s.includes('noindex'));
});
test('the unfinished recovery archive is not published', () => {
  assert.ok(!fs.existsSync(path.join(root, 'recovery')));
});
test('the website is not indexed, reads as a final site (no sample wording) and sends nothing to unconfirmed services', () => {
  for (const f of demo) {
    const h = read(f);
    assert.ok(h.includes('name="robots" content="noindex, nofollow"'), f + ' must be noindex');
    assert.ok(!/mapengo|showcase|demonstration|sample|restyled|case study/i.test(h), f + ' must read as the final public website');
    assert.ok(h.includes('fonts/') || !h.includes('<link rel="stylesheet" href="http'), f);
    assert.ok(!/formspree/i.test(h) && !/mailto:/i.test(h), f + ' must not use Formspree or an unconfirmed email');
    assert.ok(!/cdnjs|fonts\.googleapis/.test(h), f + ' must not load third-party files');
  }
  assert.ok(!/formspree|fetch\(/i.test(read('work/madya-swa-nyuku/app.js')), 'app.js must not post anywhere');
});
test('the demo uses the tested estimator rules, not a copy', () => {
  assert.ok(!fs.existsSync(path.join(root, 'work/madya-swa-nyuku/pest-rules.js')));
  for (const f of ['index', 'pricing'].map(n => 'work/madya-swa-nyuku/' + n + '.html')) assert.ok(read(f).includes('../../assets/js/pest-rules.js'), f);
});
test('every local file the demo references exists', () => {
  for (const f of demo) {
    const h = read(f);
    for (const m of h.matchAll(/(?:href|src)="((?!https?:|mailto:|tel:|data:|#|\.\.)[^"#?]+)/g)) assert.ok(fs.existsSync(path.join(root, 'work/madya-swa-nyuku', m[1])), f + ' -> ' + m[1]);
  }
});
