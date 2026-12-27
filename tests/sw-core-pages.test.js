// Guards the offline behaviour: every main page and every Blog article must be stored on install,
// and offline.html must be self-contained (it is shown for any address, so relative links would break).
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
const list = name => {
  const m = sw.match(new RegExp('const ' + name + ' = \\[([\\s\\S]*?)\\];'));
  assert.ok(m, name + ' list not found in sw.js');
  return [...m[1].matchAll(/'([^']+)'/g)].map(x => x[1]);
};
const core = list('CORE_PAGES'), shell = list('SHELL_ASSETS');

test('every main-navigation page is stored on install', () => {
  const src = fs.readFileSync(path.join(root, 'assets/js/components.js'), 'utf8');
  const hrefs = [...new Set([...src.matchAll(/href: '([^']+\/)'/g)].map(m => './' + m[1]))];
  assert.ok(hrefs.includes('./blog/'), 'Blog should be in the navigation');
  for (const h of hrefs) assert.ok(core.includes(h), h + ' missing from CORE_PAGES');
  assert.ok(core.includes('./'), 'homepage missing');
});

test('the Blog listing and every Blog article are stored on install', () => {
  const posts = fs.readdirSync(path.join(root, 'blog/posts'), { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name);
  assert.ok(posts.length >= 3);
  for (const p of posts) assert.ok(core.includes('./blog/posts/' + p + '/'), p + ' missing from CORE_PAGES');
});

test('every stored page and asset exists in the repository', () => {
  for (const u of core) assert.ok(fs.existsSync(path.join(root, u, u.endsWith('/') ? 'index.html' : '')), u);
  for (const u of shell) assert.ok(fs.existsSync(path.join(root, u)), u);
});

test('the stylesheets and scripts of each stored page are stored too', () => {
  for (const u of core) {
    const html = fs.readFileSync(path.join(root, u, 'index.html'), 'utf8');
    for (const m of html.matchAll(/(?:href|src)="((?!https?:|\/\/|data:)[^"#?]+\.(?:css|js))(?:\?[^"]*)?"/g)) {
      const abs = path.relative(root, path.resolve(path.join(root, u), m[1])).split(path.sep).join('/');
      assert.ok(shell.includes('./' + abs), u + ' needs ' + abs + ' which is not in SHELL_ASSETS');
    }
  }
});

test('offline.html is stored and works for any address', () => {
  assert.ok(shell.includes('./offline.html'));
  const h = fs.readFileSync(path.join(root, 'offline.html'), 'utf8');
  assert.ok(!/https?:\/\/(?!www\.w3\.org)/.test(h), 'offline.html must not load anything from another host');
  assert.ok(!/<link[^>]+rel="stylesheet"/i.test(h), 'offline.html must not link a stylesheet');
  assert.ok(!/<script[^>]+src=/i.test(h) && !/<img[^>]+src=/i.test(h), 'offline.html must not load files');
  assert.ok(/id="retry"/.test(h) && /id="home"/.test(h), 'retry and homepage actions required');
});

test('the worker still leaves POST, Range, cross-origin and sw.js requests alone', () => {
  for (const s of ["request.method !== 'GET'", "url.origin !== self.location.origin", "endsWith('/sw.js')", "request.headers.has('range')"]) assert.ok(sw.includes(s), s);
});
