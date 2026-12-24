"""Per-product page composition for the eight product showcases.
Each product has its own hero, section order, section variants and a signature section.
Everything shown is concept material derived from the product data; nothing here claims a deployment."""
import re
from html import escape as e

# hero: split | center | bleed | left ; order: section ids in display order (after hero)
L = {
 'ai-automation-platform': dict(hero='inline', iface=('The review workspace', 'A document, its extracted fields and the decision, side by side'),
    order=['iface', 'sig', 'users', 'feat', 'prob', 'arch', 'sec', 'sa', 'limits', 'links'], feats='rows', prob='stack'),
 'erp-operations-platform': dict(hero='split', iface=('One purchase order, end to end', 'From requisition to approval, purchasing and goods receipt'),
    order=['iface', 'sig', 'prob', 'users', 'feat', 'sa', 'arch', 'sec', 'limits', 'links'], feats='num', prob='r37'),
 'security-digital-trust-platform': dict(hero='center', iface=('An investigation, start to finish', 'Events, identities and the response, in one case'),
    order=['iface', 'prob', 'sig', 'feat', 'users', 'arch', 'sec', 'sa', 'limits', 'links'], feats='cols2', prob='quote'),
 'business-intelligence-platform': dict(hero='bleed', iface=('The analytical report', 'Scenario, geography and the numbers behind them'),
    order=['iface', 'sig', 'prob', 'feat', 'sa', 'users', 'arch', 'sec', 'limits', 'links'], feats='grid', prob='quote'),
 'industrial-supply-chain-platform': dict(hero='left', iface=('The plant, by site and asset', 'Layout, equipment condition and work orders'),
    order=['iface', 'sig', 'users', 'prob', 'feat', 'arch', 'sa', 'sec', 'limits', 'links'], feats='num', prob='r37'),
 'fintech-payment-platform': dict(hero='split', iface=('The ledger and the reconciliation', 'Double entry, matching and exceptions with an audit trail'),
    order=['iface', 'sig', 'feat', 'prob', 'arch', 'users', 'sec', 'sa', 'limits', 'links'], feats='rows', prob='stack'),
 'healthcare-administration-platform': dict(hero='center', iface=('The day\u2019s schedule', 'Calendar, patient journey and referrals, with synthetic patients'),
    order=['iface', 'users', 'sig', 'feat', 'prob', 'sa', 'arch', 'sec', 'limits', 'links'], feats='grid', prob='quote'),
 'agriculture-energy-infrastructure-platform': dict(hero='bleed', iface=('Sites, fields and sensors', 'A map-first view of physical infrastructure'),
    order=['iface', 'sig', 'prob', 'users', 'feat', 'arch', 'sec', 'sa', 'limits', 'links'], feats='cols2', prob='r37'),
}

FH = {'ai-automation-platform': 800, 'erp-operations-platform': 780, 'security-digital-trust-platform': 820, 'business-intelligence-platform': 860, 'industrial-supply-chain-platform': 820, 'fintech-payment-platform': 640, 'healthcare-administration-platform': 780, 'agriculture-energy-infrastructure-platform': 840}

def sig(slug, p):
    def cards(rows):
        return '<div class="px-sig">%s</div>' % ''.join('<div><b>%s</b><span>%s</span><p>%s</p></div>' % (e(a), e(b), e(c)) for a, b, c in rows)
    def strip(items):
        return '<ol class="px-strip">%s</ol>' % ''.join('<li><b>%s</b><span>%s</span></li>' % (e(a), e(b)) for a, b in items)
    S = {
     'ai-automation-platform': ('Who decides', 'Automation where it is safe, people where it matters', cards([
        ('Posted automatically', 'High confidence, within limit', 'Fields read with high confidence and a total inside the approval limit are posted without a person. The thresholds are configurable.'),
        ('Sent to a reviewer', 'Low confidence or over limit', 'The reviewer sees the document beside the fields, with weak fields marked. They approve, correct or send back.'),
        ('Held as an exception', 'Unreadable or inconsistent', 'The document waits in a queue with the reason. Nothing is posted until a person resolves it.')])),
     'erp-operations-platform': ('Lifecycle', 'Six stages, one record', strip([('Requisition', 'Raised by a department'), ('Approval', 'By value and budget'), ('Order', 'Sent to supplier'), ('Goods received', 'Checked against the order'), ('Invoice match', 'Three-way check'), ('Closed', 'Audit trail kept')])),
     'security-digital-trust-platform': ('Permissions', 'Who can do what, in plain view', '<div class="dx-tw px-mx"><table class="dx-t"><thead><tr><th>Role</th><th>View events</th><th>Open case</th><th>Isolate account</th><th>Close case</th></tr></thead><tbody><tr><th scope="row">Analyst</th><td>Yes</td><td>Yes</td><td>Request</td><td>No</td></tr><tr><th scope="row">Responder</th><td>Yes</td><td>Yes</td><td>Yes</td><td>Request</td></tr><tr><th scope="row">Lead</th><td>Yes</td><td>Yes</td><td>Yes</td><td>Yes</td></tr><tr><th scope="row">Auditor</th><td>Read only</td><td>Read only</td><td>No</td><td>No</td></tr></tbody></table></div><p class="px-note">Illustrative role design. Every action is written to an audit record.</p>'),
     'business-intelligence-platform': ('Lineage', 'Every number can be traced', strip([('Source', 'Finance, sales, operations'), ('Cleaned', 'Rules and checks applied'), ('Modelled', 'Defined once, reused'), ('Explained', 'Definition beside the figure'), ('Forecast', 'Method and range shown')])),
     'industrial-supply-chain-platform': ('Asset condition', 'From a healthy asset to a raised work order', strip([('Running', 'Within limits'), ('Watch', 'Trend moving'), ('Inspect', 'Checklist completed'), ('Work order', 'Planned and assigned'), ('Back in service', 'Recorded and closed')])),
     'fintech-payment-platform': ('A journal entry', 'Every posting balances', '<div class="px-ledger" role="table" aria-label="Example journal"><div role="row"><span>J-90418</span><span>Settlement received</span><span></span><span></span></div><div role="row"><span></span><span>Bank</span><span>R 12 480.00</span><span></span></div><div role="row"><span></span><span>Merchant payable</span><span></span><span>R 12 480.00</span></div><div role="row" class="t"><span></span><span>Total</span><span>R 12 480.00</span><span>R 12 480.00</span></div></div><p class="px-note">Synthetic figures. Debits equal credits; a mistake is corrected by a reversing journal, never by editing.</p>'),
     'healthcare-administration-platform': ('Patient journey', 'From booking to follow-up', strip([('Booked', 'Reception or patient'), ('Reminded', 'WhatsApp or SMS'), ('Arrived', 'Checked in'), ('Seen', 'Practitioner schedule'), ('Referred', 'If needed'), ('Follow-up', 'Booked before leaving')])),
     'agriculture-energy-infrastructure-platform': ('Sites', 'Different assets, one operating picture', strip([('Pivot field', 'Soil moisture, water use'), ('Borehole', 'Level and pump status'), ('Solar array', 'Output and inverter alerts'), ('Pump station', 'Flow and pressure'), ('Inspection', 'Checklist and photo')])),
    }
    t, h, body = S[slug]
    return '<section class="cx-section px-sigsec" aria-labelledby="sig-h"><div class="container"><p class="mx-eyebrow"><span class="mx-eyebrow-i">00</span>%s</p><h2 id="sig-h">%s</h2>%s</div></section>' % (e(t), e(h), body)

def compose(slug, p, html):
    cfg = L[slug]
    m = re.match(r'(.*?<main[^>]*>)(.*)(\s*</main>.*)$', html, re.S)
    pre, inner, post = m.groups()
    parts = re.split(r'\n(?=    <section )', inner)
    sec = {}
    keymap = {'Product hero': 'hero', 'interface-h': 'iface', 'prob-h': 'prob', 'sa-h': 'sa', 'users-h': 'users', 'feat-h': 'feat', 'arch-h': 'arch', 'sec-h': 'sec', 'limits-h': 'limits', 'links-h': 'links', 'cta-h': 'cta', 'More work': 'more'}
    for s in parts:
        mm = re.search(r'aria-label(?:ledby)?="([^"]+)"', s)
        if mm and mm.group(1) in keymap: sec[keymap[mm.group(1)]] = s
    t, sub = cfg['iface']
    s = sec['iface']
    s = re.sub(r'(<p class="mx-eyebrow"><span class="mx-eyebrow-i">[^<]*</span>)Product interface', r'\1' + e(t), s)
    s = s.replace('<h2 id="interface-h">What it looks like</h2>', '<h2 id="interface-h">%s</h2>' % e(sub))
    sec['iface'] = s
    sec['sig'] = sig(slug, p)
    # problem / solution variants
    pv = cfg['prob']
    sec['prob'] = sec['prob'].replace('class="container wk-two"', 'class="container wk-two v-%s"' % pv)
    # features variant
    sec['feat'] = sec['feat'].replace('class="wk-feats"', 'class="wk-feats f-%s"' % cfg['feats'])
    # tidy: SA context shares a row with limits where possible
    order = [k for k in cfg['order'] if k in sec]
    body = []
    n = 0
    for k in order:
        s = sec[k]
        s = re.sub(r'class="cx-section( alt)?"', lambda mo: 'class="cx-section%s"' % (' alt' if n % 2 else ''), s, count=1) if 'class="cx-section' in s else s
        if 'cx-section' in s or 'px-sigsec' in s: n += 1
        body.append(s)
    # fix px-sigsec alternation
    out = sec['hero'] + '\n' + '\n'.join(body) + '\n' + sec['cta'] + '\n' + sec['more']
    out = out.replace('<main id="main-content" class="jd"', '')
    fh = FH.get(slug, 800)
    pre = pre.replace('<main id="main-content" class="jd" style="--pa:%s">' % p['accent'], '<main id="main-content" class="jd" data-hero="%s" style="--pa:%s;--fh:%dpx">' % (cfg['hero'], p['accent'], fh))
    return pre + '\n' + out + post
