#!/usr/bin/env python3
"""Generate WebP siblings for large raster images and point <img> tags at them.

Originals are kept on disk (open-graph and fallback use). Run from the repo root.
  python3 tools/optimize-images.py
Idempotent: skips images that already have a newer .webp, and rewrites each tag once.
"""
import re, glob, os
from PIL import Image
ROOTS = ['assets/img/cases', 'assets/img/portfolio', 'assets/img/novice.png']
MIN_BYTES = 40 * 1024
RESPONSIVE = {'hero-card.png': [(640, 'q'), (1000, 'q'), (1456, 'q')]}   # displayed at 358-728 CSS px
def rasters():
    for r in ROOTS:
        if os.path.isfile(r): yield r
        else:
            for f in glob.glob(r + '/**/*', recursive=True):
                if f.lower().endswith(('.png', '.jpg', '.jpeg')): yield f
made = {}
for f in rasters():
    if os.path.getsize(f) < MIN_BYTES: continue
    base = os.path.splitext(f)[0]; w = base + '.webp'
    im = Image.open(f); im.load()
    if im.mode not in ('RGB', 'RGBA'): im = im.convert('RGBA' if 'A' in im.getbands() else 'RGB')
    big = im if im.width <= 1600 else im.resize((1600, round(im.height * 1600 / im.width)), Image.LANCZOS)
    if not (os.path.exists(w) and os.path.getmtime(w) >= os.path.getmtime(f)):
        big.save(w, 'WEBP', quality=80, method=6)
    made[f] = (w, im.size)
    for width, _ in RESPONSIVE.get(os.path.basename(f), []):
        v = '%s-%d.webp' % (base, width)
        if not os.path.exists(v):
            im.resize((width, round(im.height * width / im.width)), Image.LANCZOS).save(v, 'WEBP', quality=78, method=6)
# rewrite html
tag = re.compile(r'<img\b[^>]*>')
changed = 0
for page in glob.glob('**/*.html', recursive=True):
    if page.startswith(('node_modules', 'tools')): continue
    s = open(page, encoding='utf-8').read(); o = s
    def fix(m):
        t = m.group(0)
        src = re.search(r'\ssrc="([^"]+)"', t)
        if not src: return t
        rel = src.group(1)
        if not rel.lower().endswith(('.png', '.jpg', '.jpeg')) or rel.startswith('http'): return t
        tgt = os.path.normpath(os.path.join(os.path.dirname(page), rel))
        if tgt not in made: return t
        w, size = made[tgt]
        new = rel.rsplit('.', 1)[0] + '.webp'
        t = t.replace('src="%s"' % rel, 'src="%s"' % new, 1)
        bn = os.path.basename(tgt)
        if bn in RESPONSIVE and 'srcset=' not in t:
            stem = new.rsplit('.', 1)[0]
            ss = ', '.join('%s-%d.webp %dw' % (stem, wd, wd) for wd, _ in RESPONSIVE[bn])
            t = t.replace(' src=', ' srcset="%s" sizes="(max-width: 900px) calc(100vw - 32px), 640px" src=' % ss, 1)
        if ' width=' not in t and ' height=' not in t:
            t = t.replace('<img', '<img width="%d" height="%d"' % size, 1)
        return t
    s = tag.sub(fix, s)
    # video posters
    def poster(m):
        rel = m.group(1); tgt = os.path.normpath(os.path.join(os.path.dirname(page), rel))
        return 'poster="%s"' % (rel.rsplit('.', 1)[0] + '.webp') if tgt in made else m.group(0)
    s = re.sub(r'poster="([^"]+\.(?:png|jpe?g))"', poster, s)
    if s != o: open(page, 'w', encoding='utf-8').write(s); changed += 1
print('images converted', len(made), 'pages rewritten', changed)
