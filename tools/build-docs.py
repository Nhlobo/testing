#!/usr/bin/env python3
"""Generate work/products/<slug>-docs.html (technical documentation) and link them from each product page.
Run after tools/build-products.py. Content lives in tools/docs_data.py."""
import json, re, html, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from docs_data import D, COMMON_DEPLOY
from docs_data2 import X
from docs_data3 import E3
import docs_data4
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
        def inside(x, y): return any(pos[i][0] - 6 <= x <= pos[i][0] + W + 6 and pos[i][1] - 6 <= y <= pos[i][1] + hs[i] + 6 for i in range(len(ents)))
        mx, my = (cen[a][0] + cen[b][0]) / 2, (cen[a][1] + cen[b][1]) / 2
        for d in range(0, 50):
            for sg in (1, -1):
                t = .5 + sg * d * .01; px, py = cen[a][0] + (cen[b][0] - cen[a][0]) * t, cen[a][1] + (cen[b][1] - cen[a][1]) * t
                if not inside(px - len(lab) * 3.3, py) and not inside(px + len(lab) * 3.3, py) and not inside(px, py): mx, my = px, py; break
            else: continue
            break
        s += '<rect x="%d" y="%d" width="%d" height="16" fill="#0d0f13"/><text x="%d" y="%d" fill="#a7b0bf" font-size="11" text-anchor="middle" font-family="Inter,sans-serif">%s</text>' % (mx - len(lab) * 3.3 - 4, my - 12, len(lab) * 6.6 + 8, mx, my, e(lab))
    return s + '</svg>'

def erd2(ents_, rels, accent, label):
    BW, CP, G = 176, 238, 58
    ncol = max(n[3] for n in ents_) + 1; nrow = max(n[4] for n in ents_) + 1
    hs = [32 + 16 * len(n[1]) + 10 for n in ents_]
    rh = [max(hs[i] for i, n in enumerate(ents_) if n[4] == r) for r in range(nrow)]
    ry = [14]
    for r in range(nrow - 1): ry.append(ry[-1] + rh[r] + G)
    W = ncol * CP - (CP - BW) + 28; H = ry[-1] + rh[-1] + 14
    pos = [(14 + n[3] * CP, ry[n[4]]) for n in ents_]
    s = '<svg viewBox="0 0 %d %d" role="img" aria-label="%s" class="dx-svg dx-erd"><defs><marker id="er" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#8b95a6"/></marker></defs>' % (W, H, e(label))
    lab = ''
    for a, b, l in rels:
        (ax, ay), (bx, by) = pos[a], pos[b]
        if ay == by:
            x1, x2 = (ax + BW, bx) if bx > ax else (ax, bx + BW); y1 = y2 = ay + 18
        else:
            x1 = x2 = ax + BW / 2; y1, y2 = (ay + hs[a], by) if by > ay else (ay, by + hs[b])
        s += '<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="#8b95a6" stroke-width="1.4" marker-end="url(#er)"/>' % (x1, y1, x2, y2)
        mx, my = (x1 + x2) / 2, (y1 + y2) / 2
        tw = len(l) * 5.6 + 8
        lab += '<rect x="%.0f" y="%.0f" width="%.0f" height="15" fill="#0d0f13"/><text x="%.0f" y="%.0f" fill="#b4bdcb" font-size="10.5" text-anchor="middle" font-family="Inter,sans-serif">%s</text>' % (mx - tw / 2, my - 8, tw, mx, my + 3, e(l))
    for i, (n, f, rule, c, r) in enumerate(ents_):
        x, y = pos[i]
        s += '<rect x="%d" y="%d" width="%d" height="%d" fill="#151a22" stroke="#313846"/><rect x="%d" y="%d" width="%d" height="26" fill="%s" opacity=".92"/><text x="%d" y="%d" fill="#0d0f13" font-size="12.5" font-weight="700" font-family="Inter,sans-serif">%s</text>' % (x, y, BW, hs[i], x, y, BW, accent, x + 9, y + 17, e(n))
        for k, fld in enumerate(f): s += '<text x="%d" y="%d" fill="#cfd6e2" font-size="11" font-family="ui-monospace,Menlo,monospace">%s</text>' % (x + 9, y + 45 + k * 16, e(fld))
    return s + lab + '</svg>'

def wrap2(t, n=21):
    if len(t) <= n: return [t]
    w = t.split(' '); best = None
    for i in range(1, len(w)):
        a, b = ' '.join(w[:i]), ' '.join(w[i:])
        sc = max(len(a), len(b))
        if best is None or sc < best[0]: best = (sc, a, b)
    return [best[1], best[2]]
KC = {'ui': '#6cb2ff', 'svc': None, 'store': '#e0a84a', 'ext': '#8b95a6', 'dec': None, 'end': None, 'step': None}
def diagram(spec, accent, zone=None, label='Diagram'):
    CP, RP, NW, NH = 205, 92, 172, 50
    cols = max(n[2] for n in spec['nodes']) + 1; rows = max(n[3] for n in spec['nodes']) + 1
    W, H = cols * CP + 20, rows * RP + 40
    pos = {n[0]: (20 + n[2] * CP + NW / 2, 30 + n[3] * RP + NH / 2) for n in spec['nodes']}
    s = '<svg viewBox="0 0 %d %d" role="img" aria-label="%s" class="dx-svg dx-dg"><defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#8b95a6"/></marker></defs>' % (W, H, e(label))
    if zone:
        zl, c0, c1 = zone; x0 = 20 + c0 * CP - 12; x1 = 20 + c1 * CP + NW + 12
        s += '<rect x="%d" y="6" width="%d" height="%d" fill="none" stroke="%s" stroke-dasharray="6 5" stroke-width="1.5" opacity=".8"/><text x="%d" y="20" fill="%s" font-size="11" font-family="Inter,sans-serif">%s</text>' % (x0, x1 - x0, H - 12, accent, x0 + 8, accent, e(zl))
    kind = {n[0]: n[4] for n in spec['nodes']}
    def clip(a, b, k):
        (ax, ay), (bx, by) = pos[a], pos[b]; dx, dy = bx - ax, by - ay
        hw, hh = NW / 2 + 3, NH / 2 + 3
        t = min(hw / abs(dx) if dx else 1e9, hh / abs(dy) if dy else 1e9)
        return ax + dx * t, ay + dy * t
    for a, b, lab in spec['edges']:
        x1, y1 = clip(a, b, kind[a]); x2, y2 = clip(b, a, kind[b])
        s += '<line x1="%.0f" y1="%.0f" x2="%.0f" y2="%.0f" stroke="#7b8596" stroke-width="1.5" marker-end="url(#ar)"/>' % (x1, y1, x2, y2)
    for n in spec['nodes']:
        i, lab, c, r, k = n; x, y = pos[i]; ls = wrap2(lab, 19 if k == 'dec' else 22)
        if k == 'dec':
            s += '<polygon points="%d,%d %d,%d %d,%d %d,%d" fill="#151a22" stroke="%s" stroke-width="1.5"/>' % (x, y - 32, x + NW / 2 + 4, y, x, y + 32, x - NW / 2 - 4, y, accent)
        elif k == 'end':
            s += '<rect x="%d" y="%d" width="%d" height="%d" rx="24" fill="#151a22" stroke="%s" stroke-width="2"/>' % (x - NW / 2, y - NH / 2, NW, NH, accent)
        else:
            col = KC.get(k) or accent
            s += '<rect x="%d" y="%d" width="%d" height="%d" fill="#151a22" stroke="#3a4352"/><rect x="%d" y="%d" width="4" height="%d" fill="%s"/>' % (x - NW / 2, y - NH / 2, NW, NH, x - NW / 2, y - NH / 2, NH, col)
            if k == 'store': s += '<text x="%d" y="%d" fill="%s" font-size="9" text-anchor="end" font-family="Inter,sans-serif">DATA</text>' % (x + NW / 2 - 6, y - NH / 2 + 12, col)
            if k == 'ext': s += '<text x="%d" y="%d" fill="%s" font-size="9" text-anchor="end" font-family="Inter,sans-serif">EXTERNAL</text>' % (x + NW / 2 - 6, y - NH / 2 + 12, col)
        for j, t in enumerate(ls):
            s += '<text x="%d" y="%d" fill="#e7eaef" font-size="12.5" font-weight="600" text-anchor="middle" font-family="Inter,sans-serif">%s</text>' % (x + (4 if k not in ('dec', 'end') else 0), y + 4 + (j - (len(ls) - 1) / 2) * 15, e(t))
    for a, b, lab in spec['edges']:
        if not lab: continue
        mx, my = (pos[a][0] + pos[b][0]) / 2, (pos[a][1] + pos[b][1]) / 2
        s += '<rect x="%.0f" y="%.0f" width="%.0f" height="15" fill="#0d0f13"/><text x="%.0f" y="%.0f" fill="#a7b0bf" font-size="10.5" text-anchor="middle" font-family="Inter,sans-serif">%s</text>' % (mx - len(lab) * 3 - 3, my - 11, len(lab) * 6 + 6, mx, my, e(lab))
    return s + '</svg>'

def section(i, sid, title, body):
    return '<section class="dx-sec" id="%s" data-s><h2><span>%02d</span>%s</h2>%s</section>' % (sid, i, e(title), body)
def build(p, d):
    slug, acc = p['slug'], p['accent']
    x = X[slug]; y = E3[slug]
    tag = lambda t, k='': '<span class="dx-tag %s">%s</span>' % (k, e(t))
    ul = lambda a: '<ul>%s</ul>' % ''.join('<li>%s</li>' % e(x) for x in a)
    ep = ''.join('<tr><td><span class="dx-m %s">%s</span></td><td><code>%s</code></td><td>%s</td></tr>' % (m.lower(), m, e(pa), e(ds)) for m, pa, ds in d['api'])
    title, req, res = d['ex']
    ex = '<p class="dx-cap">%s</p>' % e(title) + ('<pre class="dx-code" aria-label="Request body"><code>%s</code></pre>' % hl(req) if req else '') + '<p class="dx-cap">Response</p><pre class="dx-code" aria-label="Response body"><code>%s</code></pre>' % hl(res)
    roles = '<div class="dx-tw"><table class="dx-t"><thead><tr><th>Role</th>%s</tr></thead><tbody>%s</tbody></table></div>' % (''.join('<th>%s</th>' % e(a) for a in d['actions']), ''.join('<tr><th scope="row">%s</th>%s</tr>' % (e(r), ''.join('<td>%s</td>' % ('<span class="y" aria-label="Allowed">&#10003;</span>' if v else '<span class="n" aria-label="Not allowed">&ndash;</span>') for v in vs)) for r, vs in d['roles']))
    roles += ('<p class="px-note">%s</p>' % e(d['rolenote'])) if d.get('rolenote') else ''
    flow = '<ol class="dx-flow">%s</ol>' % ''.join('<li><span>%d</span>%s</li>' % (i + 1, e(x)) for i, x in enumerate(d['flow']))
    def tbl(head, rows): return '<div class="dx-tw"><table class="dx-t"><thead><tr>%s</tr></thead><tbody>%s</tbody></table></div>' % (''.join('<th>%s</th>' % h for h in head), ''.join('<tr>%s</tr>' % ''.join(('<th scope="row"><code>%s</code></th>' if i == 0 else '<td>%s</td>') % e(c) for i, c in enumerate(r)) for r in rows))
    apispec = ''.join('<div class="dx-ep"><h4><span class="dx-m %s">%s</span> <code>%s</code> <small>%s</small></h4><p><b>Authentication and permissions.</b> %s</p><p class="dx-cap">Request</p>%s<p class="dx-cap">Response</p>%s<p><b>Idempotency, pagination and behaviour.</b> %s</p></div>' % (a['m'].lower(), a['m'], e(a['p']), e(a['title']), e(a['auth']), tbl(['Field', 'Type', 'Validation'], a['req']), tbl(['Field', 'Meaning'], a['res']), e(a['notes'])) for a in y['api'])
    rl = y['rules']
    rules = '<h3>Transition rules</h3><dl class="dx-dl">%s</dl>' % ''.join('<dt>%s</dt><dd>%s</dd>' % (t, e(rl[k])) for t, k in [('Valid transitions', 'valid'), ('Invalid transitions', 'invalid'), ('Approval rules', 'approvals'), ('Failure states', 'failure'), ('Retry behaviour', 'retry'), ('Recovery', 'recovery'), ('Audit requirements', 'audit')])
    decis = ''.join('<h3>%s</h3><p>%s</p>' % (e(t), e(b)) for t, b in y['decisions'])
    secs = [
      ('overview', 'Product overview', '<p>%s</p><div class="dx-ev"><div>%s<p>Architecture, data model and workflows in this document.</p></div><div>%s<p>Endpoint and payload examples.</p></div><div>%s<p>The interface preview, with synthetic data and no backend.</p></div><div>%s<p>None yet. No repository, deployment or test result exists.</p></div></div>' % (e(d['overview']), tag('Proposed reference design', 'a'), tag('Illustrative example', 'b'), tag('Implemented preview', 'c'), tag('Verified evidence', 'd'))),
      ('architecture', 'System architecture', tag('Proposed reference design', 'a') + '<p>Components, data stores and external systems. The dashed line marks the platform and security boundary. Arrows show the direction of requests or events.</p>' + diagram(x['arch'], acc, x['arch']['zone'], p['title'] + ' architecture') + '<h3>Boundaries</h3><p>%s</p><h3>Important flows</h3>' % e(x['boundary']) + ul(x['arch']['flows'])),
      ('modules', 'Main modules', '<dl class="dx-dl">%s</dl>' % ''.join('<dt>%s</dt><dd>%s</dd>' % (e(a), e(b)) for a, b in d['modules'])),
      ('roles', 'User roles and permissions', '<p>Least-privilege roles. A tick means the role may perform the action.</p>' + roles),
      ('workflows', 'Workflow design', tag('Proposed reference design', 'a') + '<p>Decision points, approval paths and exception paths. Rounded boxes are end states and diamonds are decisions.</p>' + diagram(x['wf'], acc, None, p['title'] + ' workflow') + '<h3>State transitions</h3><p>%s</p><h3>Happy path</h3>' % e(x['states']) + flow + rules),
      ('data', 'Data model', tag('Proposed reference design', 'a') + '<p>Reference entities, relationships and key fields. Arrows point from the owning entity to the dependent one. PK is a primary key, FK a foreign key. This is a design for discussion, not an existing schema.</p>' + erd2(y['ents'], y['rels'], acc, p['title'] + ' entity relationship diagram') + '<h3>Entities, constraints and lifecycle</h3><div class="dx-tw"><table class="dx-t dx-ent"><thead><tr><th>Entity</th><th>Key fields</th><th>Constraints, ownership and lifecycle</th></tr></thead><tbody>%s</tbody></table></div>' % ''.join('<tr><th scope="row">%s</th><td><code>%s</code></td><td>%s</td></tr>' % (e(n), e(', '.join(f)), e(r)) for n, f, r, c, rw in y['ents'])),
      ('integration', 'Integration architecture', '<div class="dx-tw"><table class="dx-t"><thead><tr><th>System</th><th>Role in the design</th></tr></thead><tbody>%s</tbody></table></div><p>Integrations go through adapters, so a system can be replaced without changing the core. Each adapter retries with back-off and reports failures to an operations queue.</p>' % ''.join('<tr><th scope="row">%s</th><td>%s</td></tr>' % (e(a), e(b)) for a, b in d['integ'])),
      ('api', 'API design', tag('Illustrative example', 'b') + '<p>JSON over HTTPS, versioned under <code>/v1</code>. <b>These endpoints and payloads are a proposed design. No live API exists.</b></p><h3>Authentication and authorisation</h3><p>%s</p><h3>Validation</h3><p>%s</p><h3>Endpoints</h3><div class="dx-tw"><table class="dx-t"><thead><tr><th>Method</th><th>Path</th><th>Purpose</th></tr></thead><tbody>%s</tbody></table></div><h3>Endpoint specifications</h3>%s<h3>Worked example</h3>%s<h3>Error responses</h3><div class="dx-tw"><table class="dx-t"><thead><tr><th>Status</th><th>Code</th><th>Meaning</th></tr></thead><tbody>%s</tbody></table></div><p>Errors share one body: a stable code, a human message and a correlation ID that appears in the logs.</p><pre class="dx-code" aria-label="Error body"><code>%s</code></pre>' % (e(x['apinotes']['auth']), e(x['apinotes']['validation']), ep, apispec, ex, ''.join('<tr><td><code>%s</code></td><td><code>%s</code></td><td>%s</td></tr>' % (a, b, e(c)) for a, b, c in x['apinotes']['errors']), hl({'error': {'code': x['apinotes']['errors'][0][1], 'message': x['apinotes']['errors'][0][2], 'correlation_id': 'req_8f3a21'}}))),
      ('security', 'Security and privacy design', tag('Proposed reference design', 'a') + ul(d['security']) + '<h3>Data access boundary</h3><p>%s</p><h3>Threat considerations</h3>' % e(x['boundary']) + ul(x['threats'])),
      ('errors', 'Error handling and audit', ul(d['audit']) + '<p>Errors use a consistent body with a stable code, a human message and a correlation ID that appears in the logs.</p>'),
      ('deployment', 'Deployment architecture', tag('Proposed reference design', 'a') + '<p>%s</p><h3>Environments and configuration</h3><p>%s</p><h3>Monitoring and backup</h3>' % (e(x['deploy'].replace('Proposed: ', '', 1)), e(x['env'])) + ul(x['ops'])),
      ('testing', 'Testing strategy', tag('Proposed reference design', 'a') + '<div class="dx-tw"><table class="dx-t"><thead><tr><th>Level</th><th>What is tested</th></tr></thead><tbody>%s</tbody></table></div><p>No test results are claimed. Nothing in this document has been executed against a real implementation.</p>' % ''.join('<tr><th scope="row">%s</th><td>%s</td></tr>' % (e(a), e(b)) for a, b in x['tests5'])),
      ('decisions', 'Engineering decisions and limitations', tag('Proposed reference design', 'a') + '<p>Why the architecture is shaped this way, and what each choice costs. The choices are design decisions to confirm with a client, not records of what has been implemented.</p>' + decis + '<h3>Limitations of this document</h3>' + ul(d['limits']) + '<p>Technology choices (language, framework, hosting provider) are made per engagement against the client\'s requirements, skills and budget.</p>'),
    ]
    toc = ''.join('<li><a href="#%s">%s</a></li>' % (s[0], e(s[1])) for s in secs)
    def pn(i):
        a = '<a href="#%s">&larr; %s</a>' % (secs[i-1][0], e(secs[i-1][1])) if i else '<span></span>'
        b = '<a href="#%s">%s &rarr;</a>' % (secs[i+1][0], e(secs[i+1][1])) if i < len(secs) - 1 else '<a href="%s.html">Back to the product &rarr;</a>' % slug
        return '<nav class="dx-pn" aria-label="Section navigation">%s%s</nav>' % (a, b)
    body = ''.join(section(i + 1, s[0], s[1], s[2] + pn(i)) for i, s in enumerate(secs))
    main = '''<main id="main-content" class="dx" style="--pa:%s">
  <div class="container dx-top"><a class="cs-back" href="%s.html">&larr; %s</a><p class="mx-eyebrow"><span class="mx-eyebrow-i">DOC</span>Technical documentation &middot; Reference design</p><h1>%s</h1><p class="svc-lead">How the platform is designed: architecture, data, workflows, roles, API, security and testing.</p>
  <div class="dx-actions"><a class="btn btn-outline-accent" href="%s.html#interface-h">Explore the interface</a><a class="btn btn-outline-accent" href="preview/%s.html" target="_blank" rel="noopener">Open the interactive preview</a></div></div>
  <div class="container dx-wrap"><aside class="dx-toc" aria-label="Documentation contents"><label class="dx-q"><span class="sr-only">Search documentation</span><input id="dx-q" type="search" placeholder="Search this documentation" autocomplete="off"></label><details class="dx-nav" open><summary>Contents</summary><nav><ol>%s</ol></nav></details><button type="button" id="dx-all" class="dx-btn">Collapse all sections</button></aside>
  <article class="dx-body">%s<p class="dx-empty" id="dx-none" hidden>No section matches that search.</p><div class="dx-cta"><h2>Discuss this design</h2><p>Tell us about your operation and we will scope what a real build would involve.</p><a class="btn btn-accent btn-lg" href="../../contact/">Start a conversation</a></div></article></div>
</main>''' % (acc, slug, e(p['title']), e(p['title']) + ': technical documentation', slug, slug, toc, body)
    js = '''<script>(function(){var q=document.getElementById('dx-q'),secs=[].slice.call(document.querySelectorAll('[data-s]')),none=document.getElementById('dx-none'),links=[].slice.call(document.querySelectorAll('.dx-toc a'));
q.addEventListener('input',function(){var v=q.value.toLowerCase().trim(),n=0;secs.forEach(function(s){var m=!v||s.textContent.toLowerCase().indexOf(v)>-1;s.hidden=!m;if(m)n++;});links.forEach(function(a,i){a.parentNode.hidden=secs[i].hidden;});none.hidden=n>0;});
if(window.innerWidth<960){var dn=document.querySelector('.dx-nav');if(dn)dn.removeAttribute('open');}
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
