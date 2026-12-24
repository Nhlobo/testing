#!/usr/bin/env python3
"""Generate work/products/<slug>-docs.html (technical documentation) and link them from each product page.
Run after tools/build-products.py. Content lives in tools/docs_data.py."""
import json, re, html, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from docs_data import D, COMMON_DEPLOY
R = Path(__file__).resolve().parent.parent
P = json.loads((R/'work/data/products.json').read_text())['products']
e = html.escape
def hl(obj):
    t = html.escape(json.dumps(obj, indent=2, ensure_ascii=False))
    t = re.sub(r'(&quot;[^&]*?&quot;)(\s*:)', r'<span class="k">\1</span>\2', t)
    t = re.sub(r':\s(&quot;.*?&quot;)', lambda m: ': <span class="s">%s</span>' % m.group(1), t)
    t = re.sub(r'(?<=[\s\[:])(-?\d+(\.\d+)?|true|false|null)(?=[,\n\]\}])', r'<span class="n">\1</span>', t)
    return t
def arch(layers, accent):
    h = 56 * len(layers) + 20; s = '<svg viewBox="0 0 520 %d" role="img" aria-label="Reference architecture, top to bottom" class="dx-svg">' % h
    for i, l in enumerate(layers):
        y = 10 + i * 56; s += '<rect x="20" y="%d" width="480" height="40" fill="#151a22" stroke="#313846"/><rect x="20" y="%d" width="5" height="40" fill="%s"/><text x="40" y="%d" fill="#e7eaef" font-size="15" font-weight="600" font-family="Inter,sans-serif">%s</text>' % (y, y, accent, y + 25, e(l))
        if i < len(layers) - 1: s += '<path d="M260 %d v14M254 %d l6 7 6 -7" fill="none" stroke="#6b7586" stroke-width="1.5"/>' % (y + 40, y + 44)
    return s + '</svg>'
def erd(ents, rels, accent):
    pos = [(10, 20), (275, 20), (540, 20), (140, 215), (405, 215)]; W = 170
    hs = [34 + 19 * len(f) for _, f in ents]; s = '<svg viewBox="0 0 720 360" role="img" aria-label="Entity relationship diagram" class="dx-svg">'
    cen = [(pos[i][0] + W / 2, pos[i][1] + hs[i] / 2) for i in range(len(ents))]
    for a, b, lab in rels:
        s += '<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="#6b7586" stroke-width="1.5"/>' % (cen[a][0], cen[a][1], cen[b][0], cen[b][1])
    for i, (n, f) in enumerate(ents):
        x, y = pos[i]; s += '<rect x="%d" y="%d" width="%d" height="%d" fill="#151a22" stroke="#313846"/><rect x="%d" y="%d" width="%d" height="26" fill="%s" opacity=".9"/><text x="%d" y="%d" fill="#0d0f13" font-size="13" font-weight="700" font-family="Inter,sans-serif">%s</text>' % (x, y, W, hs[i], x, y, W, accent, x + 10, y + 18, e(n))
        for k, fld in enumerate(f): s += '<text x="%d" y="%d" fill="#cfd6e2" font-size="12" font-family="ui-monospace,Menlo,monospace">%s</text>' % (x + 10, y + 46 + k * 19, e(fld))
    for a, b, lab in rels:
        mx, my = (cen[a][0] + cen[b][0]) / 2, (cen[a][1] + cen[b][1]) / 2
        s += '<rect x="%d" y="%d" width="%d" height="16" fill="#0d0f13"/><text x="%d" y="%d" fill="#a7b0bf" font-size="11" text-anchor="middle" font-family="Inter,sans-serif">%s</text>' % (mx - len(lab) * 3.3 - 4, my - 12, len(lab) * 6.6 + 8, mx, my, e(lab))
    return s + '</svg>'
def section(i, sid, title, body):
    return '<section class="dx-sec" id="%s" data-s><h2><span>%02d</span>%s</h2>%s</section>' % (sid, i, e(title), body)
def build(p, d):
    slug, acc = p['slug'], p['accent']
    ul = lambda a: '<ul>%s</ul>' % ''.join('<li>%s</li>' % e(x) for x in a)
    ep = ''.join('<tr><td><span class="dx-m %s">%s</span></td><td><code>%s</code></td><td>%s</td></tr>' % (m.lower(), m, e(pa), e(ds)) for m, pa, ds in d['api'])
    title, req, res = d['ex']
    ex = '<p class="dx-cap">%s</p>' % e(title) + ('<pre class="dx-code" aria-label="Request body"><code>%s</code></pre>' % hl(req) if req else '') + '<p class="dx-cap">Response</p><pre class="dx-code" aria-label="Response body"><code>%s</code></pre>' % hl(res)
    roles = '<div class="dx-tw"><table class="dx-t"><thead><tr><th>Role</th>%s</tr></thead><tbody>%s</tbody></table></div>' % (''.join('<th>%s</th>' % e(a) for a in d['actions']), ''.join('<tr><th scope="row">%s</th>%s</tr>' % (e(r), ''.join('<td>%s</td>' % ('<span class="y" aria-label="Allowed">&#10003;</span>' if v else '<span class="n" aria-label="Not allowed">&ndash;</span>') for v in vs)) for r, vs in d['roles']))
    flow = '<ol class="dx-flow">%s</ol>' % ''.join('<li><span>%d</span>%s</li>' % (i + 1, e(x)) for i, x in enumerate(d['flow']))
    secs = [
      ('overview', 'Product overview', '<p>%s</p><p class="dx-note"><b>Status.</b> This is reference documentation for a Mapengo showcase concept. The architecture is a proposed reference design and every example is illustrative. The only implemented artefact is the interactive preview, which uses synthetic data and has no backend.</p>' % e(d['overview'])),
      ('architecture', 'System architecture', '<p>Proposed layered reference architecture. Requests flow from the top layer downward.</p>' + arch(d['layers'], acc)),
      ('modules', 'Main modules', '<dl class="dx-dl">%s</dl>' % ''.join('<dt>%s</dt><dd>%s</dd>' % (e(a), e(b)) for a, b in d['modules'])),
      ('roles', 'User roles and permissions', '<p>Least-privilege roles. A tick means the role may perform the action.</p>' + roles),
      ('workflows', 'Core workflow', flow),
      ('data', 'Data model', '<p>Principal entities and relationships in the reference design. Field lists are abbreviated.</p>' + erd(d['entities'], d['rels'], acc)),
      ('integration', 'Integration architecture', '<div class="dx-tw"><table class="dx-t"><thead><tr><th>System</th><th>Role in the design</th></tr></thead><tbody>%s</tbody></table></div><p>Integrations go through adapters, so a system can be replaced without changing the core. Each adapter retries with back-off and reports failures to an operations queue.</p>' % ''.join('<tr><th scope="row">%s</th><td>%s</td></tr>' % (e(a), e(b)) for a, b in d['integ'])),
      ('api', 'API design', '<p>JSON over HTTPS, versioned under <code>/v1</code>, authenticated with short-lived tokens. Endpoints below are a proposed design. <b>The examples are illustrative and no live API exists.</b></p><div class="dx-tw"><table class="dx-t"><thead><tr><th>Method</th><th>Path</th><th>Purpose</th></tr></thead><tbody>%s</tbody></table></div>%s' % (ep, ex)),
      ('security', 'Security and privacy design', ul(d['security'])),
      ('errors', 'Error handling and audit', ul(d['audit']) + '<p>Errors use a consistent body with a stable code, a human message and a correlation ID that appears in the logs.</p>'),
      ('deployment', 'Deployment architecture', '<p>%s</p>' % e(COMMON_DEPLOY)),
      ('testing', 'Testing strategy', ul(d['tests']) + '<p>Alongside these, unit tests cover business rules, contract tests cover each integration, and a small set of end-to-end journeys runs on every release. No test results are claimed for this concept.</p>'),
      ('decisions', 'Technical decisions and limitations', ul(d['limits']) + '<p>Technology choices (language, framework, hosting provider) are made per engagement. Mapengo selects them with the client against their team, budget and risk.</p>'),
    ]
    toc = ''.join('<li><a href="#%s">%s</a></li>' % (s[0], e(s[1])) for s in secs)
    body = ''.join(section(i + 1, s[0], s[1], s[2]) for i, s in enumerate(secs))
    main = '''<main id="main-content" class="dx" style="--pa:%s">
  <div class="container dx-top"><a class="cs-back" href="%s.html">&larr; %s</a><p class="mx-eyebrow"><span class="mx-eyebrow-i">DOC</span>Technical documentation &middot; Reference design</p><h1>%s</h1><p class="svc-lead">How the platform is designed: architecture, data, workflows, roles, API, security and testing.</p>
  <div class="dx-actions"><a class="btn btn-outline-accent" href="%s.html#interface-h">Explore the interface</a><a class="btn btn-outline-accent" href="preview/%s.html" target="_blank" rel="noopener">Open the interactive preview</a></div></div>
  <div class="container dx-wrap"><aside class="dx-toc" aria-label="Documentation contents"><label class="dx-q"><span class="sr-only">Search documentation</span><input id="dx-q" type="search" placeholder="Search this documentation" autocomplete="off"></label><nav><ol>%s</ol></nav><button type="button" id="dx-all" class="dx-btn">Collapse all sections</button></aside>
  <article class="dx-body">%s<p class="dx-empty" id="dx-none" hidden>No section matches that search.</p><div class="dx-cta"><h2>Discuss this design</h2><p>Tell us about your operation and we will scope what a real build would involve.</p><a class="btn btn-accent btn-lg" href="../../contact/">Start a conversation</a></div></article></div>
</main>''' % (acc, slug, e(p['title']), e(p['title']) + ': technical documentation', slug, slug, toc, body)
    js = '''<script>(function(){var q=document.getElementById('dx-q'),secs=[].slice.call(document.querySelectorAll('[data-s]')),none=document.getElementById('dx-none'),links=[].slice.call(document.querySelectorAll('.dx-toc a'));
q.addEventListener('input',function(){var v=q.value.toLowerCase().trim(),n=0;secs.forEach(function(s){var m=!v||s.textContent.toLowerCase().indexOf(v)>-1;s.hidden=!m;if(m)n++;});links.forEach(function(a,i){a.parentNode.hidden=secs[i].hidden;});none.hidden=n>0;});
var allBtn=document.getElementById('dx-all'),closed=false;allBtn.addEventListener('click',function(){closed=!closed;secs.forEach(function(s){s.classList.toggle('shut',closed);});allBtn.textContent=closed?'Expand all sections':'Collapse all sections';});
secs.forEach(function(s){var h=s.querySelector('h2');h.setAttribute('tabindex','0');h.setAttribute('role','button');h.addEventListener('click',function(){s.classList.toggle('shut');});h.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();s.classList.toggle('shut');}});});
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){links.forEach(function(a){a.classList.toggle('on',a.getAttribute('href')==='#'+x.target.id);});}});},{rootMargin:'-20% 0px -70% 0px'});secs.forEach(function(s){io.observe(s);});}})();</script>'''
    src = (R/('work/products/%s.html' % slug)).read_text()
    head, tail = src[:src.index('<main')], src[src.index('</main>') + 7:]
    url = 'https://www.mapengoinnovations.co.za/work/products/%s-docs.html' % slug
    head = re.sub(r'<title>.*?</title>', '<title>%s Technical Documentation | Mapengo Innovations</title>' % e(p['title']), head, flags=re.S)
    desc = 'Reference architecture, data model, workflows, roles, API design, security and testing for the %s.' % p['title']
    head = re.sub(r'(<meta name="description" content=")[^"]*', r'\g<1>' + e(desc), head)
    head = re.sub(r'(<link rel="canonical" href=")[^"]*', r'\g<1>' + url, head)
    head = re.sub(r'(<meta property="og:url" content=")[^"]*', r'\g<1>' + url, head)
    head = re.sub(r'(<meta property="og:title" content=")[^"]*', r'\g<1>' + e(p['title']) + ' technical documentation', head)
    head = re.sub(r'(<meta property="og:description" content=")[^"]*', r'\g<1>' + e(desc), head)
    head = re.sub(r'<script type="application/ld\+json">.*?</script>', '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@type": "TechArticle", "headline": p['title'] + ': technical documentation', "description": desc, "url": url, "publisher": {"@type": "Organization", "name": "Mapengo Innovations"}}) + '</script>', head, flags=re.S)
    head = head.replace('</head>', '<link rel="stylesheet" href="../../assets/css/docs.css">\n</head>', 1)
    (R/('work/products/%s-docs.html' % slug)).write_text(head + main + tail.replace('</body>', js + '\n</body>'))
    # link from the product page (idempotent)
    cta = '<p class="wk-docs-cta"><a class="btn btn-outline-accent btn-lg" href="%s-docs.html">Technical documentation <span aria-hidden="true">&rarr;</span></a></p>' % slug
    if 'wk-docs-cta' not in src:
        src = re.sub(r'(<p class="svc-lead">.*?</p>)', lambda m: m.group(1) + cta, src, count=1, flags=re.S)
    src = src.replace('The interactive preview above is the current demonstration.', 'The interactive preview above is the current demonstration. Read the <a href="%s-docs.html">technical documentation</a> for the reference architecture, data model and API design.' % slug)
    (R/('work/products/%s.html' % slug)).write_text(src)
for p in P:
    build(p, D[p['slug']])
print('docs built', len(P))
sm = (R/'sitemap.xml').read_text()
for p in P:
    u = 'https://www.mapengoinnovations.co.za/work/products/%s-docs.html' % p['slug']
    if u not in sm:
        sm = sm.replace('</urlset>', '  <url><loc>%s</loc></url>\n</urlset>' % u)
(R/'sitemap.xml').write_text(sm)
