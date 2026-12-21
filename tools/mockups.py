"""Illustrative interface mockups (static HTML, synthetic data). One distinct layout per product."""
def _frame(title, body):
    return '<div class="mk" aria-hidden="true"><div class="mk-bar"><i></i><i></i><i></i><span>%s</span></div><div class="mk-body">%s</div></div>' % (title, body)
def rows(items, cls=''):
    return ''.join('<div class="mk-row %s">%s</div>' % (cls, ''.join('<span>%s</span>' % c for c in r)) for r in items)
def pill(t, k=''): return '<b class="mk-pill %s">%s</b>' % (k, t)
def bars(vals, h=70):
    m = max(vals); return '<div class="mk-bars" style="height:%dpx">%s</div>' % (h, ''.join('<i style="height:%d%%"></i>' % (v*100//m) for v in vals))
def line(pts, forecast=None, w=300, h=90):
    m = max(pts + (forecast or [])); n = len(pts) + len(forecast or []) - 1
    xy = lambda i, v: '%d,%d' % (i*w//n, h - v*(h-8)//m - 4)
    a = ' '.join(xy(i, v) for i, v in enumerate(pts))
    s = '<svg viewBox="0 0 %d %d" preserveAspectRatio="none" class="mk-line"><polyline points="%s" fill="none" style="stroke:var(--pa,#7aa2ff)" stroke-width="2"/>' % (w, h, a)
    if forecast:
        k = len(pts)-1; f = ' '.join(xy(k+i, v) for i, v in enumerate([pts[-1]]+forecast))
        s += '<polyline points="%s" fill="none" style="stroke:var(--pa,#7aa2ff)" stroke-width="2" stroke-dasharray="5 4" opacity=".7"/>' % f
    return s + '</svg>'

def ai():
    return _frame('Automation | Review queue', '''<div class="mk-3"><div class="mk-col"><h5>Inbox</h5>%s</div>
<div class="mk-col mk-doc"><h5>Invoice INV-2041.pdf</h5><div class="mk-paper"><i></i><i></i><i class="s"></i><i></i><i class="s"></i></div>
<div class="mk-field"><small>Supplier</small>Sample Supplies (Pty) Ltd</div><div class="mk-field warn"><small>Total &middot; check</small>R 12 480.00</div><div class="mk-field"><small>Due date</small>2026-02-14</div></div>
<div class="mk-col"><h5>Workflow</h5><ol class="mk-flow"><li class="d">Received</li><li class="d">Extracted</li><li class="n">Awaiting approval</li><li>Posted to accounts</li></ol><div class="mk-btns"><span class="ok">Approve</span><span>Correct</span></div></div></div>''' % rows([['INV-2041', pill('Review','w')], ['PO-1180', pill('Done','ok')], ['CONTRACT-77', pill('Queued')], ['INV-2040', pill('Done','ok')]]))
def erp():
    return _frame('Operations | Purchase requisitions', '''<div class="mk-side"><nav><b>Procurement</b><span>Suppliers</span><span>Inventory</span><span>Finance</span><span>People</span><span>Reports</span></nav>
<div class="mk-main"><div class="mk-tiles"><div><small>Open requisitions</small><b>14</b></div><div><small>Awaiting approval</small><b>5</b></div><div><small>Budget used</small><b>62%%</b></div></div>
%s<h5>Budget by department</h5><div class="mk-hb"><span>Operations</span><i style="width:72%%"></i></div><div class="mk-hb"><span>Finance</span><i style="width:41%%"></i></div><div class="mk-hb"><span>Facilities</span><i style="width:58%%"></i></div></div></div>''' % rows([['REQ-0412', 'Safety equipment', 'R 8 900', pill('Approve','w')], ['REQ-0411', 'Office supplies', 'R 1 250', pill('Approved','ok')], ['REQ-0410', 'Pump spares', 'R 22 400', pill('Manager','')]]))
def sec():
    return _frame('Trust | Access and audit', '''<div class="mk-2"><div><h5>Role matrix</h5><table class="mk-mx"><tr><th></th><th>View</th><th>Edit</th><th>Admin</th></tr><tr><td>Auditor</td><td>&#9679;</td><td></td><td></td></tr><tr><td>Manager</td><td>&#9679;</td><td>&#9679;</td><td></td></tr><tr><td>Administrator</td><td>&#9679;</td><td>&#9679;</td><td>&#9679;</td></tr></table>
<div class="mk-alert"><b>Unusual sign-in</b><span>New device, outside usual hours. Review required.</span></div></div>
<div><h5>Audit trail</h5>%s</div></div>''' % rows([['09:14', 'user.role.changed', 'admin'], ['09:02', 'sign-in.success', 'm.user'], ['08:57', 'sign-in.failed x3', 'unknown'], ['08:40', 'export.created', 'auditor']], 'mk-mono'))
def bi():
    return _frame('Insight | Performance overview', '''<div class="mk-tiles"><div><small>Revenue (sample)</small><b>R 4.2m</b></div><div><small>Orders</small><b>1 380</b></div><div><small>Average basket</small><b>R 3 040</b></div></div>
<div class="mk-2"><div><h5>Trend and forecast</h5>%s<small class="mk-note">Dashed line: forecast</small></div><div><h5>By region</h5>%s</div></div>''' % (line([30,34,33,40,44,43,50,55,52], [58,61,65]), bars([60,45,80,35,55])))
def ind():
    return _frame('Operations | Assets and maintenance', '''<div class="mk-2"><div><h5>Asset register</h5>%s</div><div><h5>Maintenance schedule</h5><div class="mk-gantt"><div><span>Conveyor 3</span><i style="left:5%%;width:30%%"></i></div><div><span>Haul truck 12</span><i style="left:25%%;width:40%%" class="w"></i></div><div><span>Pump P-7</span><i style="left:55%%;width:25%%"></i></div><div><span>Generator</span><i style="left:15%%;width:20%%"></i></div></div><h5>Stock cover</h5>%s</div></div>''' % (rows([['CV-003','Conveyor',pill('Running','ok')],['HT-012','Haul truck',pill('Service due','w')],['PM-007','Pump',pill('Running','ok')],['GN-001','Generator',pill('Standby')]]), bars([80,55,30,65,45],50)))
def fin():
    return _frame('Payments | Reconciliation', '''<div class="mk-tiles"><div><small>Matched today</small><b>86</b></div><div><small>Exceptions</small><b>3</b></div><div><small>Unpaid invoices</small><b>12</b></div></div>%s<div class="mk-note2">Test environment. No live payments.</div>''' % rows([['INV-3301','R 2 400.00',pill('Matched','ok')],['INV-3302','R 980.50',pill('Matched','ok')],['INV-3299','R 15 000.00',pill('Amount differs','w')],['TXN-88-41','R 640.00',pill('No invoice','w')]], 'mk-mono'))
def health():
    return _frame('Clinic | Schedule', '''<div class="mk-2"><div><h5>Today</h5><div class="mk-sched"><span>08:00</span><i>Demo Patient A &middot; Consultation</i><span>09:00</span><i class="b">Demo Patient B &middot; Follow-up</i><span>10:00</span><i></i><span>11:00</span><i>Demo Patient C &middot; Review</i></div></div>
<div><h5>Patient record</h5><div class="mk-card"><b>Demo Patient A</b><small>Synthetic data</small><div class="mk-field"><small>Next appointment</small>Tue 09:30</div><div class="mk-field"><small>Consent on file</small>Yes</div><div class="mk-field"><small>Reminder</small>SMS sent</div></div></div></div>''')
def agri():
    return _frame('Sites | Monitoring', '''<div class="mk-tiles"><div><small>Borehole level</small><b>4.2 m</b></div><div><small>Soil moisture</small><b>31%%</b></div><div><small>Solar output</small><b>12 kW</b></div></div>
<div class="mk-2"><div><h5>Energy use, 7 days</h5>%s</div><div><h5>Alerts</h5>%s</div></div>''' % (line([20,22,21,30,26,24,23]), rows([['Pump 2', pill('Fault','w')],['Tank 1', pill('Low','w')],['Meter B', pill('OK','ok')]])))
M = {'ai-automation-platform': ai, 'erp-operations-platform': erp, 'security-digital-trust-platform': sec, 'business-intelligence-platform': bi,
     'industrial-supply-chain-platform': ind, 'fintech-payment-platform': fin, 'healthcare-administration-platform': health, 'agriculture-energy-infrastructure-platform': agri}
