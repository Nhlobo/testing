#!/usr/bin/env python3
"""Generate work/products/*.html and the pipeline section of work/index.html from work/data/products.json.
Run from the repo root: python3 tools/build-products.py"""
import json, re, html, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import mockups as MK
import cardvis as CV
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
PVMAP = {'ai-automation-platform':'ai','erp-operations-platform':'erp','security-digital-trust-platform':'security','business-intelligence-platform':'bi','industrial-supply-chain-platform':'industrial','fintech-payment-platform':'fintech','healthcare-administration-platform':'health','agriculture-energy-infrastructure-platform':'agri'}
LINKS = [('github','Source repository'),('live','Launch live demo'),('demo','Open demo environment'),('video','Watch demo video'),('docs','Read documentation')]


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

TRY = {
 'ai-automation-platform': ['Open the review queue and select an invoice. Correct a low-confidence field and watch the VAT check update.', 'Approve, send back or reject. The queue and audit history change with each decision.', 'In Workflows, change the approval threshold in rand and see where documents route.', 'Open Exceptions to assign and resolve items that need a person.'],
 'erp-operations-platform': ['Open a requisition and check it against the department budget and approval limit.', 'Approve it, create the purchase order, then receive goods to move stock.', 'In Inventory, issue stock and watch the reorder flag and movement history.', 'Open a supplier to see its tax clearance status.'],
 'security-digital-trust-platform': ['Open the incident and work through the response actions. It can only be closed after both are done.', 'Select an identity to change a role, require MFA or disable the account.', 'Tick permissions in the role matrix.', 'Keep or revoke access in the access review.'],
 'business-intelligence-platform': ['Change the period, region or business unit and watch every figure and chart recalculate.', 'Drill down from a region into its branches.', 'Compare actual, forecast and last year, with the method and range stated.', 'Refresh a stale data source, then download the CSV report.'],
 'industrial-supply-chain-platform': ['Select a site, then an asset, to see its condition and maintenance history.', 'Raise a work order from the asset and move it from open to completed.', 'Complete or defer a preventive maintenance task and see the next due date.', 'Issue a part from the warehouse and acknowledge an alert.'],
 'fintech-payment-platform': ['Open a payment to see its event history. Release, decline or refund it.', 'In Reconciliation, pick a bank line and a ledger entry, then match them. A difference creates an exception.', 'Record a payment against an invoice or send a reminder.', 'Download the daily summary as CSV.'],
 'healthcare-administration-platform': ['Book a free slot in the schedule, then check the patient in or cancel.', 'Open a synthetic patient record. Tabs change with the role you preview under Access.', 'Move a referral through received, booked and completed.', 'Queue appointment reminders and see them in the communication history.'],
 'agriculture-energy-infrastructure-platform': ['Select a site and change the reading range between 24 hours, 7 days and 30 days.', 'In Energy, change the load-shedding scenario and see fuel and backup demand change.', 'Acknowledge and resolve an incident.', 'Schedule maintenance from an asset and mark it done.']}

import layouts as LY

def detail(p, i):
    prev, nxt = P[i-1], P[(i+1) % len(P)]
    lis = lambda a: ''.join('<li>%s</li>' % e(x) for x in a)
    feats = ''.join('<article><h3>%s</h3><p>%s</p></article>' % (e(t), e(d)) for t, d in p['features_d'])
    arch = ''.join('<div><dt>%s</dt><dd>%s</dd></div>' % (e(t), e(d)) for t, d in p['architecture'])
    steps = ''.join('<li><span class="wk-step-n">%d</span><span>%s</span></li>' % (n+1, e(x)) for n, x in enumerate(p['how']))
    tags = ''.join('<span>%s</span>' % e(t) for t in p['tags'])
    if p.get('screenshots'):
        vis = '<div class="wk-shots">%s</div>' % ''.join('<figure><img src="../../%s" alt="%s" loading="lazy"></figure>' % (e(x['src']), e(x['alt'])) for x in p['screenshots'])
        tryl = ''
        vcap = 'Screenshots of the application.'
    else:
        mod = R/('assets/js/pv/%s.js' % PVMAP[p['slug']])
        if mod.exists():
            vis = '<div class="wk-frame-wrap"><iframe class="wk-frame" src="preview/%s.html" title="Interactive preview of %s, using synthetic data" loading="lazy"></iframe></div><p class="wk-frame-open"><a href="preview/%s.html" target="_blank" rel="noopener">Open the preview full screen</a></p>' % (p['slug'], e(p['title']), p['slug'])
            vcap = 'Interactive concept preview. Every record is synthetic demonstration data, and nothing here connects to a real service.'
            tryl = '<div class="wk-try"><h3 class="wk-sub">Try it in the preview</h3><ul>' + ''.join('<li>%s</li>' % e(t) for t in TRY[p['slug']]) + '</ul></div>'
        else:
            vis = MK.M[p['slug']]()
            vcap = 'Illustrative interface mockup with synthetic data.'
    stack = p.get('stack')
    stackblock = ('<h3 class="wk-sub">Technology stack</h3><p class="wk-tags">%s</p>' % ''.join('<span>%s</span>' % e(t) for t in stack)) if stack else ('<h3 class="wk-sub">Technology direction</h3><p class="wk-tags">%s</p>' % ''.join('<span>%s</span>' % e(t) for t in p.get('tech', [])))
    avail = [(k, l) for k, l in LINKS if p['links'].get(k)]
    if p.get('caseStudy'): avail.append(('caseStudy', 'Read the case study'))
    src = dict(p['links']); src['caseStudy'] = p.get('caseStudy')
    if avail:
        linkblock = '<div class="svc-hero-actions">%s</div>' % ''.join('<a class="btn btn-outline-accent btn-lg" href="%s" rel="noopener">%s</a>' % (e(src[k]), l) for k, l in avail)
    else:
        linkblock = '<p class="wk-none">The interactive preview above is the current demonstration. A verified live demonstration, repository and documentation will be linked here when they exist.</p>'
    ref = e(p['title']).replace(' ', '%20').replace('&amp;', '%26')
    return '''<main id="main-content" class="jd" style="--pa:%(accent)s">
    <section class="svc-hero" aria-label="Product hero">
      <div class="container">
        <a class="cs-back" href="../index.html#solutions">&larr; All work</a>
        <p class="mx-eyebrow"><span class="mx-eyebrow-i">01</span>%(cat)s &middot; %(typ)s</p>
        <h1>%(title)s</h1>
        <p class="svc-lead">%(short)s</p>
        <p class="wk-status-line">%(badge)s <span>%(note)s</span></p>
        <div class="svc-hero-actions">
          <a class="btn btn-primary btn-lg" href="../../contact/?ref=%(ref)s">Discuss a similar solution <span aria-hidden="true">&rarr;</span></a>
          <a class="btn btn-outline-accent btn-lg" href="#interface-h">See the interface <span aria-hidden="true">&darr;</span></a>
        </div>
        <dl class="svc-facts">
          <div><dt>Type</dt><dd>%(typ)s</dd></div>
          <div><dt>Built for</dt><dd>%(user0)s</dd></div>
          <div><dt>Live application</dt><dd>%(demo)s</dd></div>
          <div><dt>Enquiries</dt><dd>Open</dd></div>
        </dl>
      </div>
    </section>

    <section class="cx-section" aria-labelledby="interface-h">
      <div class="container">
        <p class="mx-eyebrow"><span class="mx-eyebrow-i">02</span>Product interface</p>
        <h2 id="interface-h">What it looks like</h2>
        <figure class="wk-mock">%(vis)s<figcaption>%(vcap)s</figcaption></figure>%(tryl)s
      </div>
    </section>

    <section class="cx-section alt" aria-labelledby="prob-h">
      <div class="container wk-two">
        <div><p class="mx-eyebrow"><span class="mx-eyebrow-i">03</span>The problem</p><h2 id="prob-h">What it addresses</h2><p class="cx-lead">%(problem)s</p></div>
        <div><p class="mx-eyebrow"><span class="mx-eyebrow-i">04</span>The solution</p><h2>How we approach it</h2><p class="cx-lead">%(solution)s</p></div>
      </div>
    </section>

    <section class="cx-section" aria-labelledby="sa-h">
      <div class="container">
        <p class="mx-eyebrow"><span class="mx-eyebrow-i">04b</span>South African context</p>
        <h2 id="sa-h">Designed for local conditions</h2>
        <p class="cx-lead">%(sa)s</p>
      </div>
    </section>

    <section class="cx-section" aria-labelledby="users-h">
      <div class="container wk-two">
        <div><p class="mx-eyebrow"><span class="mx-eyebrow-i">05</span>Intended users</p><h2 id="users-h">Who uses it</h2><ul class="px-points">%(users)s</ul></div>
        <div><p class="mx-eyebrow"><span class="mx-eyebrow-i">06</span>How it works</p><h2>The core flow</h2><ol class="wk-steps">%(steps)s</ol></div>
      </div>
    </section>

    <section class="cx-section alt" aria-labelledby="feat-h">
      <div class="container">
        <p class="mx-eyebrow"><span class="mx-eyebrow-i">07</span>Core functionality</p>
        <h2 id="feat-h">What it does</h2>
        <div class="wk-feats">%(feats)s</div>
      </div>
    </section>

    <section class="cx-section" aria-labelledby="arch-h">
      <div class="container wk-two">
        <div><p class="mx-eyebrow"><span class="mx-eyebrow-i">08</span>Architecture direction</p><h2 id="arch-h">How it is put together</h2><dl class="wk-arch">%(arch)s</dl>%(stackblock)s</div>
        <div><p class="mx-eyebrow"><span class="mx-eyebrow-i">09</span>Potential integrations</p><h2>What it connects to</h2><ul class="px-points">%(integ)s</ul></div>
      </div>
    </section>

    <section class="cx-section alt" aria-labelledby="sec-h">
      <div class="container wk-two">
        <div><p class="mx-eyebrow"><span class="mx-eyebrow-i">10</span>Security considerations</p><h2 id="sec-h">Protecting the data</h2><ul class="px-points">%(sec)s</ul></div>
        <div><p class="mx-eyebrow"><span class="mx-eyebrow-i">11</span>Business value</p><h2>Why it matters</h2><ul class="px-points">%(value)s</ul>
        <p class="wk-tags">%(tags)s</p></div>
      </div>
    </section>

    <section class="cx-section" aria-labelledby="limits-h">
      <div class="container">
        <p class="mx-eyebrow"><span class="mx-eyebrow-i">12</span>Scope and limits</p>
        <h2 id="limits-h">What to know</h2>
        <ul class="px-points">%(cons)s</ul>
      </div>
    </section>

    <section class="cx-section alt" aria-labelledby="links-h">
      <div class="container">
        <p class="mx-eyebrow"><span class="mx-eyebrow-i">13</span>Application and source</p>
        <h2 id="links-h">Demonstration, code and documentation</h2>
        %(links)s
      </div>
    </section>

    <section class="cta-section" aria-labelledby="cta-h">
      <div class="container" style="text-align:center;">
        <h2 id="cta-h">Need something like this?</h2>
        <p class="lead" style="max-width:56ch;margin-inline:auto;">Tell us how your organisation works today. We will respond with a scoped proposal.</p>
        <div class="svc-hero-actions" style="justify-content:center;margin-top:var(--space-8);">
          <a class="btn btn-primary btn-lg" href="../../contact/?ref=%(ref)s">Discuss a similar solution <span aria-hidden="true">&rarr;</span></a>
          <a class="btn btn-outline-accent btn-lg" href="../index.html#solutions">More solutions <span aria-hidden="true">&rarr;</span></a>
        </div>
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
''' % dict(accent=p['accent'], cat=e(p['category']), typ=e(p['type']), title=e(p['title']), short=e(p['short']), badge=badge(p['status']), note=e(ST[p['status']]['note']),
           ref=ref, user0=e(p['users'][0].split(' that ')[0].split(' who ')[0]), demo='Available' if (p['links'].get('live') or p['links'].get('demo')) else 'Not linked yet',
           vis=vis, vcap=vcap, tryl=tryl, sa=e(p['sa']), problem=e(p['problem']), solution=e(p['solution']), users=lis(p['users']), steps=steps, feats=feats, arch=arch, stackblock=stackblock,
           integ=lis(p['integrations']), sec=lis(p['security']), value=lis(p['value']), tags=tags, cons=lis(p['constraints']), links=linkblock,
           ps=prev['slug'], pt=e(prev['title']), ns=nxt['slug'], nt=e(nxt['title']))

def page(p, i):
    h = head(p)
    # base HEAD already ends right before <main>; add JSON-LD in the head
    ld = {"@context": "https://schema.org", "@type": "WebPage", "name": p['title'], "description": p['short'],
          "url": "https://www.mapengoinnovations.co.za/work/products/%s.html" % p['slug'],
          "isPartOf": {"@type": "WebSite", "name": "Mapengo Innovations", "url": "https://www.mapengoinnovations.co.za/"}}
    h = h.replace('</head>', '  <script type="application/ld+json">%s</script>\n</head>' % json.dumps(ld), 1)
    full = detail(p, i)
    full = LY.compose(p['slug'], p, full)
    _n = [0]
    def _r(m):
        _n[0] += 1
        return 'mx-eyebrow-i">%02d</span>' % _n[0]
    full = re.sub(r'mx-eyebrow-i">[0-9a-z]+</span>', _r, full)
    return h + full + '\n' + TAIL

def card(p):
    n = [q['slug'] for q in P].index(p['slug']) + 1
    return ('<a class="wk-card wk-pipe-card" href="products/%s.html" data-status="%s" style="--pa:%s" aria-label="%s: explore solution">'
            '<div class="wk-pipe-vis" aria-hidden="true">%s</div>'
            '<div class="wk-card-body"><p class="wk-card-meta"><span class="wk-card-n">%02d</span><span>%s</span><span class="wk-card-badge">%s</span></p><h3>%s</h3><p>%s</p>'
            '<span class="wk-card-more">Explore Solution <span aria-hidden="true">&rarr;</span></span></div></a>') % (
        p['slug'], p['status'], p['accent'], e(p['title']), CV.V[p['slug']](), n, e(p['type']), 'Product concept', e(p['title']), e(p['short']))

def section():
    return '''<!-- products:start (generated by tools/build-products.py) -->
    <section class="wk-pipe-sec" id="solutions" data-group="solutions" aria-labelledby="pipe-h">
      <div class="container">
        <p class="mx-eyebrow"><span class="mx-eyebrow-i">03</span>Company Solutions</p>
        <h2 id="pipe-h">Technology solutions we design and engineer</h2>
        <p class="cx-lead">Eight product showcases covering AI, operations, security, analytics, industry, finance, healthcare and agriculture. Each page sets out the problem, the interface, the functionality, the architecture direction and the security approach. Interfaces are illustrative designs with synthetic data. None is presented as a live or client-deployed system.</p>
        <div class="wk-grid wk-pipe-grid">%s</div>
        <p class="wk-pipe-note">Own a similar problem? <a href="../contact/">Tell us about it</a>.</p>
      </div>
    </section>
    <!-- products:end -->''' % ''.join(card(p) for p in P)

(R/'work/products/preview').mkdir(exist_ok=True)
for p in P:
    mod = PVMAP[p['slug']]
    if (R/('assets/js/pv/%s.js' % mod)).exists():
        (R/'work/products/preview'/('%s.html' % p['slug'])).write_text('''<!doctype html>
<html lang="en-ZA"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>%s | Interactive preview | Mapengo Innovations</title><link rel="stylesheet" href="../../../assets/css/pv.css">
<style>html,body{height:100%%;margin:0;background:#101216}.pv{height:100%%;min-height:0;border:0}.pv-body{min-height:0}noscript{color:#ccc;font:14px system-ui;padding:24px;display:block}</style></head>
<body><div id="pv-root" aria-label="Interactive preview"></div><noscript>The interactive preview needs JavaScript.</noscript>
<script src="../../../assets/js/pv/core.js"></script>%s<script src="../../../assets/js/pv/%s.js"></script></body></html>
''' % (e(p['title']), ('<script src="../../../assets/js/pv/%s-x.js"></script>' % mod) if (R/('assets/js/pv/%s-x.js' % mod)).exists() else '', mod))
for i, p in enumerate(P):
    (R/'work/products'/('%s.html' % p['slug'])).write_text(page(p, i))
idx = (R/'work/index.html').read_text()
if '<!-- products:start' in idx:
    idx = re.sub(r'<!-- products:start.*?<!-- products:end -->', lambda m: section(), idx, flags=re.S)
else:
    k = idx.index('<section class="wk-ind-sec"')
    idx = idx[:k] + section() + '\n\n    ' + idx[k:]
ld = {"@context":"https://schema.org","@type":"CollectionPage","name":"Work | Mapengo Innovations","url":"https://www.mapengoinnovations.co.za/work/",
      "mainEntity":{"@type":"ItemList","name":"Company solutions","itemListElement":[{"@type":"ListItem","position":n+1,"url":"https://www.mapengoinnovations.co.za/work/products/%s.html"%p['slug'],"name":p['title']} for n,p in enumerate(P)]}}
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
