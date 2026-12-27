const test = require('node:test'); const assert = require('node:assert');
const fs = require('fs'); const d = 'work/salon/';
const html = fs.readFileSync(d + 'index.html', 'utf8'), js = fs.readFileSync(d + 'salon.js', 'utf8'), css = fs.readFileSync(d + 'salon.css', 'utf8');
test('salon is labelled a concept and makes no backend claim', () => {
  assert.match(html, /placeholder brand, not a client/i); assert.match(html, /nothing is stored or sent/i);
});
test('salon page loads no third-party files and posts nothing', () => {
  assert.doesNotMatch(html + css, /https?:\/\/(?!www\.mapengoinnovations\.co\.za)[^"')\s]*\.(js|css|woff2?)/i);
  assert.doesNotMatch(js, /fetch\(|XMLHttpRequest|sendBeacon|\.submit\(/);
});
test('booking hand-off is a WhatsApp link the user opens', () => { assert.match(js, /wa\.me\/\?text=/); assert.match(js, /noopener/.test(html) ? /./ : /noopener/); });
test('salon has reduced-motion and visible focus rules', () => { assert.match(css, /prefers-reduced-motion/); assert.match(css, /:focus-visible/); });
test('salon does not reuse the black/gold look or Pest Control red', () => { assert.doesNotMatch(css, /#C9A66B|#d7261e/i); });
