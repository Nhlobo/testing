const test = require('node:test'); const assert = require('node:assert'); const fs = require('fs'); const path = require('path');
const D = 'work/juta-daco/'; const pages = ['index', 'services', 'projects', 'order-paint', 'privacy', 'terms'];
const read = f => fs.readFileSync(D + f, 'utf8');
test('website pages exist, are noindex and read as the final public website', () => {
  for (const p of pages) { const t = read(p + '.html'); assert.match(t, /name="robots" content="noindex, nofollow"/); assert.doesNotMatch(t, /mapengo|showcase|redesign|proposal|sample|demo|live site|nhlobo\.github/i, p); }
});
test('pages send nothing: no forms, no fetch, no XHR', () => {
  for (const f of [...pages.map(p => p + '.html'), 'jd.js', 'order.js']) { const t = read(f); assert.doesNotMatch(t, /<form|fetch\(|XMLHttpRequest|sendBeacon/i, f); }
});
test('every local href/src resolves to a file', () => {
  for (const p of pages) for (const m of read(p + '.html').matchAll(/(?:href|src)="([^"#?]+)/g)) { const h = m[1]; if (/^(https?:|mailto:|tel:|data:)/.test(h)) continue; assert.ok(fs.existsSync(path.normalize(D + h)), p + ' -> ' + h); }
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
test('the case study has no comparison wording and does not link to an internal copy', () => {
  const P = JSON.parse(fs.readFileSync('data/portfolio.json', 'utf8')); assert.strictEqual(P.delivered.length, 4); assert.ok(P.delivered.includes('construction'));
  const c = fs.readFileSync('work/projects/construction.html', 'utf8'); assert.doesNotMatch(c, /redesign|proposal|before and after/i); assert.doesNotMatch(c, /href="\.\.\/juta-daco\//);
});

test('delivered-work case studies and showcases show one finished UI, with no comparison or redesign wording', () => {
  const files = ['work/projects/madya-swa-nyuku.html', 'work/projects/construction.html', 'work/madya-swa-nyuku/index.html', 'work/madya-swa-nyuku/pricing.html'];
  for (const f of files) { const t = fs.readFileSync(f, 'utf8'); assert.doesNotMatch(t, /redesign|proposal|before and after|before-pricing/i, f); }
});
test('delivered work is called systems and websites, never projects', () => {
  for (const f of ['index.html', 'work/index.html', 'about/index.html']) { const t = fs.readFileSync(f, 'utf8'); assert.doesNotMatch(t, /delivered projects?|Client project|Website project/i, f); }
});

test('case studies open the independent client websites in a new tab and carry no hosting or preview wording', () => {
  const want = { 'work/projects/construction.html': 'https://nhlobo.github.io/Juta_Daco_Contruction/', 'work/projects/madya-swa-nyuku.html': 'https://nhlobo.github.io/MADYASWANYUKU/' };
  for (const [f, url] of Object.entries(want)) {
    const t = fs.readFileSync(f, 'utf8');
    const m = t.match(/<a [^>]*>View Their Website/);
    assert.ok(m, f + ' needs a View Their Website button');
    assert.ok(m[0].includes('href="' + url + '"') && m[0].includes('target="_blank"') && m[0].includes('rel="noopener noreferrer"'), f);
    assert.equal(m[0].match(/href="([^"]*)"/)[1], url, f + ' must link to exactly ' + url);
    assert.doesNotMatch(t, /madyaswanyuku\.com/i, f + ' must not reference the disconnected custom domain');
    assert.doesNotMatch(t, /<iframe|github\.com|preview|not indexed|local server|Not tested|static hosting/i, f);
    assert.doesNotMatch(t, /pest[- ]management/i, f);
  }
});
test('client websites and their case studies carry no tool, generator or development references', () => {
  const files = ['work/projects/construction.html', 'work/projects/madya-swa-nyuku.html', 'assets/css/case-jd.css', 'assets/css/case-md.css'];
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(d + '/' + e.name) : [d + '/' + e.name]);
  for (const d of ['work/juta-daco', 'work/madya-swa-nyuku']) for (const f of walk(d)) if (/\.(html|css|js|svg|txt)$/.test(f) && !/fonts\/OFL|LICENSE/.test(f)) files.push(f);
  for (const f of files) { const t = fs.readFileSync(f, 'utf8'); assert.doesNotMatch(t, /claude|chatgpt|openai|anthropic|figma|generated by|name="generator"|lorem ipsum|TODO|FIXME/i, f); }
});
test('client site stylesheets and scripts carry a cache-busting version so an updated design is never paired with a stale file', () => {
  for (const [d, pages] of [['work/juta-daco', ['index', 'services', 'projects', 'order-paint', 'privacy', 'terms']], ['work/madya-swa-nyuku', ['index', 'about', 'contact', 'pricing', 'privacy-policy', 'terms']]])
    for (const p of pages) { const t = fs.readFileSync(d + '/' + p + '.html', 'utf8'); assert.match(t, /(jd|styles)\.css\?v=\d+/, d + '/' + p); }
});

// ---- High-resolution case-study screenshots ----
function webpSize(file) {
  const b = fs.readFileSync(file);
  assert.equal(b.toString('ascii', 0, 4), 'RIFF', file); assert.equal(b.toString('ascii', 8, 12), 'WEBP', file);
  const k = b.toString('ascii', 12, 16);
  if (k === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (k === 'VP8L') { const v = b.readUInt32LE(21); return [(v & 0x3fff) + 1, ((v >> 14) & 0x3fff) + 1]; }
  if (k === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  throw new Error('unknown webp ' + file);
}
const SHOTS = {
  'work/projects/construction.html': ['construction', ['jd-home-desktop', 'jd-services-desktop', 'jd-projects-desktop', 'jd-steps-desktop', 'jd-order-desktop'], ['jd-home-mobile', 'jd-projects-mobile', 'jd-order-mobile']],
  'work/projects/madya-swa-nyuku.html': ['pest-control', ['md-home-desktop', 'md-pests-desktop', 'md-drawer-desktop', 'md-pathways-desktop', 'md-process-desktop', 'md-prices-desktop', 'md-estimate-desktop'], ['md-home-mobile', 'md-pests-mobile', 'md-estimate-mobile']]
};
test('case-study screenshots exist with real high-resolution pixel dimensions', () => {
  for (const [page, [dir, desk, mob]] of Object.entries(SHOTS)) {
    const base = 'assets/img/cases/' + dir + '/';
    for (const n of desk) {
      for (const [suffix, w] of [['-1280', 1280], ['', 2560], ['-3840', 3840]]) {
        const f = base + n + suffix + '.webp'; assert.ok(fs.statSync(f).size > 20000, f + ' is empty or tiny');
        assert.deepEqual(webpSize(f), [w, w * 5 / 8], f);
      }
      const master = 'assets/img/cases/masters/' + n + '-master.webp'; assert.deepEqual(webpSize(master), [7680, 4800], master);
    }
    for (const n of mob) {
      for (const [suffix, w] of [['', 780], ['-1170', 1170], ['-1560', 1560]]) {
        const f = base + n + suffix + '.webp'; assert.ok(fs.statSync(f).size > 10000, f + ' is empty or tiny');
        assert.deepEqual(webpSize(f), [w, Math.round(w * 3376 / 1560)], f);
      }
      const master = 'assets/img/cases/masters/' + n + '-master.webp'; assert.deepEqual(webpSize(master), [1560, 3376], master);
    }
  }
});
test('case-study pages reference every screenshot with srcset, sizes and intrinsic dimensions that match the files', () => {
  for (const [page, [dir, desk, mob]] of Object.entries(SHOTS)) {
    const t = fs.readFileSync(page, 'utf8');
    for (const n of [...desk, ...mob]) {
      const m = t.match(new RegExp('<img [^>]*src="\\.\\./\\.\\./assets/img/cases/' + dir + '/' + n + '\\.webp"[^>]*>'));
      assert.ok(m, page + ' must reference ' + n);
      const tag = m[0]; assert.match(tag, /srcset="/, n); assert.match(tag, /sizes="/, n); assert.match(tag, /\balt="[^"]+"/, n);
      const [w, h] = webpSize('assets/img/cases/' + dir + '/' + n + '.webp');
      assert.ok(tag.includes('width="' + w + '"') && tag.includes('height="' + h + '"'), n + ' attributes must match the file ' + w + 'x' + h);
      for (const u of tag.match(/srcset="([^"]*)"/)[1].split(',')) { const p = u.trim().split(' ')[0]; assert.ok(fs.existsSync('work/projects/' + p), p + ' in srcset must resolve'); }
    }
  }
});
test('first visible case-study screenshots load eagerly and the rest are lazy', () => {
  const t = fs.readFileSync('work/projects/madya-swa-nyuku.html', 'utf8');
  for (const n of ['md-home-desktop', 'md-home-mobile']) { const m = t.match(new RegExp('<img [^>]*' + n + '\\.webp"[^>]*>'))[0]; assert.match(m, /fetchpriority="high"/); assert.doesNotMatch(m, /loading="lazy"/); }
  const p = t.match(/<img [^>]*md-pests-desktop\.webp"[^>]*>/)[0]; assert.match(p, /loading="lazy"/);
});
