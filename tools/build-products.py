#!/usr/bin/env python3
"""Generate work/products/*.html and the pipeline section of work/index.html from work/data/products.json.
Run from the repo root: python3 tools/build-products.py"""
import json, re, html
from pathlib import Path
R = Path(__file__).resolve().parent.parent
D = json.loads((R/'work/data/products.json').read_text())
ST = D['statuses']; P = D['products']
e = html.escape
base = (R/'work/projects/construction.html').read_text()
HEAD = base[:base.index('<main')]
TAIL = '''  <footer id="site-footer"></footer>
  <script src="../../assets/js/main.js" defer></script>
</body>
</html>
'''
LINKS = [('github','Source repository'),('live','Launch live demo'),('demo','Open demo environment'),('video','Watch demo video'),('docs','Read documentation')]
STAGES = ['planned','in-development','prototype','demo','live']

def head(p):
    h = HEAD
    url = 'https://www.mapengoinnovations.co.za/work/products/%s.html' % p['slug']
    title = '%s | Company Product | Mapengo Innovations' % p['title']
    desc = '%s Status: %s. A Mapengo Innovations technology demonstration, not a client deployment.' % (p['short'], ST[p['status']]['label'])
    h = re.sub(r'<title>.*?</title>', '<title>%s</title>' % e(title), h)
    h = h.replace('<html lang="en">', '<html lang="en-ZA">')
    h = re.sub(r'\s*<meta (name|property)="(description|og:[a-z:]+|twitter:[a-z:]+|keywords)"[^>]*>', '', h)
    h = re.sub(r'\s*<link rel="canonical"[^>]*>', '', h)
    meta = ('\n  <meta name="description" content="%s" />\n  <meta property="og:title" content="%s">\n  <meta property="og:description" content="%s">\n'
            '  <meta property="og:url" content="%s">\n  <meta property="og:type" content="article">\n  <meta property="og:image" content="https://www.mapengoinnovations.co.za/assets/img/og-image.svg">\n'
            '  <meta name="twitter:card" content="summary_large_image">\n  <link rel="canonical" href="%s" />\n') % (e(desc), e(title), e(desc), url, url)
    return h.replace('<title>', meta.lstrip('\n') + '  <title>', 1)

def badge(s): return '<span class="wk-st wk-st-%s">%s</span>' % (s, e(ST[s]['label']))

def detail(p, i):
    prev, nxt = P[i-1], P[(i+1) % len(P)]
    lis = lambda a: ''.join('<li>%s</li>' % e(x) for x in a)
    steps = ''.join('<li><span class="wk-step-n">%d</span><span>%s</span></li>' % (n+1, e(x)) for n, x in enumerate(p['how']))
    cur = STAGES.index(p['status'])
    track = ''.join('<li class="%s"><b>%s</b><span>%s</span></li>' % ('is-now' if n == cur else ('is-done' if n < cur else ''), e(ST[s]['label']), 'Current stage' if n == cur else ('Complete' if n < cur else 'Not reached')) for n, s in enumerate(STAGES))
    avail = [(k, l) for k, l in LINKS if p['links'].get(k)]
    if avail:
        btns = ''.join('<a class="btn btn-outline-accent" href="%s" rel="noopener">%s</a>' % (e(p['links'][k]), l) for k, l in avail)
        linkblock = '<div class="svc-hero-actions">%s</div>' % btns
    else:
        linkblock = '<p class="wk-none">No repository, demo or documentation is available yet. Links appear here only when a real, verified destination exists.</p>'
    tags = ''.join('<span>%s</span>' % e(t) for t in p['tags'])
    body = '''<main id="main-content" class="jd">
    <section class="svc-hero" aria-label="Product hero">
      <div class="container">
        <a class="cs-back" href="../index.html#pipeline">&larr; All work</a>
        <p class="mx-eyebrow"><span class="mx-eyebrow-i">01</span>%(cat)s &middot; %(typ)s</p>
        <h1>%(title)s</h1>
        <p class="svc-lead">%(short)s</p>
        <p class="wk-status-line">%(badge)s <span>%(note)s</span></p>
        <div class="svc-hero-actions">
          <a class="btn btn-primary btn-lg" href="../../contact/?ref=%(ref)s">Discuss a similar system <span aria-hidden="true">&rarr;</span></a>
          <a class="btn btn-outline-accent btn-lg" href="#status-h">See project status <span aria-hidden="true">&darr;</span></a>
        </div>
        <dl class="svc-facts">
          <div><dt>Type</dt><dd>%(typ)s</dd></div>
          <div><dt>Status</dt><dd>%(label)s</dd></div>
          <div><dt>Client</dt><dd>None. Built by Mapengo</dd></div>
          <div><dt>Demo</dt><dd>%(demo)s</dd></div>
        </dl>
      </div>
    </section>

    <section class="cx-section" aria-labelledby="prob-h">
      <div class="container">
        <p class="mx-eyebrow"><span class="mx-eyebrow-i">02</span>The problem</p>
        <h2 id="prob-h">What this addresses</h2>
        <p class="cx-lead">%(problem)s</p>
      </div>
    </section>

    <section class="cx-section alt" aria-labelledby="sol-h">
      <div class="container">
        <p class="mx-eyebrow"><span class="mx-eyebrow-i">03</span>The proposed solution</p>
        <h2 id="sol-h">What we intend to build</h2>
        <p class="cx-lead">%(solution)s</p>
        <ul class="px-points">%(features)s</ul>
      </div>
    </section>

    <section class="cx-section" aria-labelledby="how-h">
      <div class="container">
        <p class="mx-eyebrow"><span class="mx-eyebrow-i">04</span>How it will work</p>
        <h2 id="how-h">The intended flow</h2>
        <ol class="wk-steps">%(steps)s</ol>
        <p class="wk-tags">%(tags)s</p>
      </div>
    </section>

    <section class="cx-section alt" aria-labelledby="status-h">
      <div class="container">
        <p class="mx-eyebrow"><span class="mx-eyebrow-i">05</span>Project status</p>
        <h2 id="status-h">Where this stands today</h2>
        <ol class="wk-track">%(track)s</ol>
        <p class="cx-lead">%(note)s</p>
        <ul class="px-points">%(cons)s</ul>
      </div>
    </section>

    <section class="cx-section" aria-labelledby="links-h">
      <div class="container">
        <p class="mx-eyebrow"><span class="mx-eyebrow-i">06</span>Demonstration and source</p>
        <h2 id="links-h">Try it or read the code</h2>
        %(links)s
      </div>
    </section>

    <section class="cs-more" aria-label="More work">
      <div class="container">
        <div class="cs-more-grid">
          <a href="%(ps)s.html"><small>&larr; Previous</small><strong>%(pt)s</strong></a>
          <a href="%(ns)s.html"><small>Next &rarr;</small><strong>%(nt)s</strong></a>
        </div>
      </div>
    </section>
  </main>
''' % dict(cat=e(p['category']), typ=e(p['type']), title=e(p['title']), short=e(p['short']), badge=badge(p['status']), note=e(ST[p['status']]['note']),
           ref=e(p['title']).replace(' ', '%20').replace('&amp;', '%26'), label=e(ST[p['status']]['label']),
           demo='Available' if p['links'].get('live') or p['links'].get('demo') else 'Not available yet', problem=e(p['problem']), solution=e(p['solution']),
           features=lis(p['features']), steps=steps, tags=tags, track=track, cons=lis(p['constraints']), links=linkblock,
           ps=prev['slug'], pt=e(prev['title']), ns=nxt['slug'], nt=e(nxt['title']))
    return body

def page(p, i):
    h = head(p)
    # base HEAD already ends right before <main>; add JSON-LD in the head
    ld = {"@context": "https://schema.org", "@type": "WebPage", "name": p['title'], "description": p['short'],
          "url": "https://www.mapengoinnovations.co.za/work/products/%s.html" % p['slug'],
          "isPartOf": {"@type": "WebSite", "name": "Mapengo Innovations", "url": "https://www.mapengoinnovations.co.za/"}}
    h = h.replace('</head>', '  <script type="application/ld+json">%s</script>\n</head>' % json.dumps(ld), 1)
    full = detail(p, i)
    return h + full + '\n' + TAIL

def card(p):
    return ('<a class="wk-card wk-pipe-card" href="products/%s.html" data-status="%s">'
            '<div class="wk-pipe-vis" aria-hidden="true"><span>%s</span></div>'
            '<div class="wk-card-body"><p class="wk-card-meta">%s<span>%s</span></p><h3>%s</h3><p>%s</p>'
            '<p class="wk-tags">%s</p><span class="wk-card-more">View the plan <span aria-hidden="true">&rarr;</span></span></div></a>') % (
        p['slug'], p['status'], p['id'], badge(p['status']), e(p['type']), e(p['title']), e(p['short']), ''.join('<span>%s</span>' % e(t) for t in p['tags']))

def section():
    n = len(P)
    return '''<!-- products:start (generated by tools/build-products.py) -->
    <section class="wk-pipe-sec" id="pipeline" aria-labelledby="pipe-h">
      <div class="container">
        <p class="mx-eyebrow"><span class="mx-eyebrow-i">03</span>Company products</p>
        <h2 id="pipe-h">What we are building next</h2>
        <p class="cx-lead">%d original platforms we are developing ourselves to show what our team can engineer. They are not client projects and none is live yet. Each page states its real status, and demo links appear only once a working, tested application exists.</p>
        <div class="wk-grid wk-pipe-grid">%s</div>
        <p class="wk-pipe-note">Statuses used: Planned, In development, Prototype, Demonstration available, Live demonstration. A project only moves up when the work exists.</p>
      </div>
    </section>
    <!-- products:end -->''' % (n, ''.join(card(p) for p in P))

for i, p in enumerate(P):
    (R/'work/products'/('%s.html' % p['slug'])).write_text(page(p, i))
idx = (R/'work/index.html').read_text()
if '<!-- products:start' in idx:
    idx = re.sub(r'<!-- products:start.*?<!-- products:end -->', lambda m: section(), idx, flags=re.S)
else:
    k = idx.index('<section class="wk-ind-sec"')
    idx = idx[:k] + section() + '\n\n    ' + idx[k:]
ld = {"@context":"https://schema.org","@type":"CollectionPage","name":"Work | Mapengo Innovations","url":"https://www.mapengoinnovations.co.za/work/",
      "mainEntity":{"@type":"ItemList","name":"Company products (planned)","itemListElement":[{"@type":"ListItem","position":n+1,"url":"https://www.mapengoinnovations.co.za/work/products/%s.html"%p['slug'],"name":p['title']} for n,p in enumerate(P)]}}
block = '<!-- ld:start --><script type="application/ld+json">%s</script><!-- ld:end -->' % json.dumps(ld)
if '<!-- ld:start' in idx: idx = re.sub(r'<!-- ld:start.*?<!-- ld:end -->', lambda m: block, idx, flags=re.S)
else: idx = idx.replace('</head>', '  ' + block + '\n</head>', 1)
(R/'work/index.html').write_text(idx)
sm = (R/'sitemap.xml').read_text()
for p in P:
    u = 'https://www.mapengoinnovations.co.za/work/products/%s.html' % p['slug']
    if u not in sm:
        sm = sm.replace('</urlset>', '  <url><loc>%s</loc></url>\n</urlset>' % u)
(R/'sitemap.xml').write_text(sm)
print('built', len(P), 'pages')
