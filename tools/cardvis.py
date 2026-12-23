"""Card-level visual compositions for the eight company product cards on the Work page.
Large, simple, readable shapes. Deliberately not shrunken interfaces."""
HEAD = '<svg viewBox="0 0 400 250" role="presentation" focusable="false" xmlns="http://www.w3.org/2000/svg">'
T = 'font-family="Inter,system-ui,sans-serif" font-size="15" font-weight="600" fill="#cfd6e2"'
D = 'font-family="Inter,system-ui,sans-serif" font-size="13.5" fill="#8b95a6"'
def box(x, y, w, h, extra=''):
    return '<rect x="%s" y="%s" width="%s" height="%s" fill="#151a22" stroke="#313846" %s/>' % (x, y, w, h, extra)
def ai():
    s = HEAD + box(24, 40, 108, 150)
    s += '<rect x="40" y="62" width="76" height="6" fill="#3a4150"/><rect x="40" y="80" width="56" height="6" fill="#3a4150"/><rect x="38" y="100" width="80" height="16" fill="var(--pa)" opacity=".28" stroke="var(--pa)"/><rect x="40" y="130" width="70" height="6" fill="#3a4150"/><rect x="40" y="148" width="44" height="6" fill="#3a4150"/>'
    s += '<text x="78" y="214" text-anchor="middle" %s>Document</text>' % T
    s += '<path d="M138 115h34" stroke="var(--pa)" stroke-width="2"/><path d="M166 109l8 6-8 6" fill="none" stroke="var(--pa)" stroke-width="2"/>'
    s += box(178, 40, 108, 150) + '<rect x="192" y="62" width="80" height="9" fill="#3a4150"/><rect x="192" y="62" width="64" height="9" fill="var(--pa)"/><rect x="192" y="88" width="80" height="9" fill="#3a4150"/><rect x="192" y="88" width="38" height="9" fill="#d9a441"/><rect x="192" y="114" width="80" height="9" fill="#3a4150"/><rect x="192" y="114" width="72" height="9" fill="var(--pa)"/>'
    s += '<text x="232" y="214" text-anchor="middle" %s>Confidence</text>' % T
    s += '<path d="M292 115h34" stroke="var(--pa)" stroke-width="2"/><path d="M320 109l8 6-8 6" fill="none" stroke="var(--pa)" stroke-width="2"/>'
    s += box(332, 70, 48, 90) + '<circle cx="356" cy="102" r="14" fill="none" stroke="#4cc38a" stroke-width="2.5"/><path d="M349 102l5 5 9-10" fill="none" stroke="#4cc38a" stroke-width="2.5"/><text x="356" y="140" text-anchor="middle" %s>OK</text>' % D
    return s + '<text x="356" y="214" text-anchor="middle" %s>Person</text></svg>' % T
def erp():
    s = HEAD; xs = [20, 144, 268]; names = ['Requisition', 'Purchase order', 'Goods received']
    for i, x in enumerate(xs):
        s += box(x, 56, 112, 116) + '<rect x="%d" y="56" width="112" height="6" fill="var(--pa)" opacity="%s"/>' % (x, [1, .7, .45][i])
        s += '<text x="%d" y="100" text-anchor="middle" %s>%s</text>' % (x + 56, T, names[i])
        s += '<rect x="%d" y="122" width="72" height="6" fill="#3a4150"/><rect x="%d" y="140" width="48" height="6" fill="#3a4150"/>' % (x + 20, x + 20)
        if i < 2: s += '<path d="M%d 114h20" stroke="var(--pa)" stroke-width="2"/>' % (x + 114)
    s += '<rect x="20" y="196" width="360" height="10" fill="#222833"/><rect x="20" y="196" width="226" height="10" fill="var(--pa)"/><text x="20" y="228" %s>Budget and approval limit checked at every step</text>' % D
    return s + '</svg>'
def security():
    s = HEAD + '<path d="M96 36l56 20v54c0 36-24 60-56 70-32-10-56-34-56-70V56z" fill="#151a22" stroke="var(--pa)" stroke-width="2.5"/><rect x="82" y="104" width="28" height="22" fill="none" stroke="#cfd6e2" stroke-width="2.5"/><path d="M88 104v-8a8 8 0 0116 0v8" fill="none" stroke="#cfd6e2" stroke-width="2.5"/>'
    for i, (n, on) in enumerate([('Administrator', 1), ('Approver', 1), ('Viewer', 0)]):
        y = 56 + i * 52; s += box(190, y, 190, 40) + '<text x="204" y="%d" %s>%s</text>' % (y + 25, T, n)
        s += '<rect x="340" y="%d" width="28" height="14" fill="%s" stroke="#313846"/><rect x="%d" y="%d" width="12" height="10" fill="#e7eaef"/>' % (y + 13, 'var(--pa)' if on else '#222833', 355 if on else 343, y + 15)
    return s + '<text x="190" y="226" %s>Roles, sign-ins and audit trail</text></svg>' % D
def bi():
    s = HEAD
    for i in range(5): s += '<line x1="30" x2="380" y1="%d" y2="%d" stroke="#232a35"/>' % (50 + i * 40, 50 + i * 40)
    hs = [70, 96, 84, 120, 136, 150]
    for i, hh in enumerate(hs): s += '<rect x="%d" y="%d" width="34" height="%d" fill="var(--pa)" opacity="%s"/>' % (44 + i * 40, 210 - hh, hh, '1' if i < 4 else '.45')
    s += '<path d="M60 150L100 130 140 140 180 100 220 82 260 64 300 48" fill="none" stroke="#e7eaef" stroke-width="2" stroke-dasharray="6 5"/>'
    s += '<text x="30" y="236" %s>Actual</text><text x="130" y="236" %s>Forecast</text><text x="30" y="30" %s>Actual against forecast, by region</text>' % (D, D, D)
    return s + '</svg>'
def industrial():
    s = HEAD + '<path d="M20 170h360" stroke="#313846" stroke-width="2"/>'
    for i, n in enumerate(['Crusher', 'Conveyor', 'Stockyard']):
        x = 24 + i * 128; s += box(x, 64, 104, 78) + '<text x="%d" y="96" text-anchor="middle" %s>%s</text>' % (x + 52, T, n)
        s += '<circle cx="%d" cy="122" r="6" fill="%s"/><text x="%d" y="126" %s>%s</text>' % (x + 22, ['#4cc38a', '#e0a84a', '#4cc38a'][i], x + 34, D, ['Running', 'Service due', 'Running'][i])
    s += '<path d="M128 103h24M256 103h24" stroke="var(--pa)" stroke-width="3"/>'
    for i in range(10): s += '<rect x="%d" y="178" width="22" height="8" fill="var(--pa)" opacity=".%d"/>' % (24 + i * 36, 4 + i % 4)
    return s + '<text x="24" y="226" %s>Assets, work orders and stock across sites</text></svg>' % D
def fintech():
    s = HEAD
    for i, (a, b) in enumerate([('R 245.50', 1), ('R 3 180.00', 1), ('R 1 450.00', 0)]):
        y = 50 + i * 58
        s += box(24, y, 138, 44) + '<text x="38" y="%d" %s>%s</text>' % (y + 28, T, a)
        s += box(238, y, 138, 44) + '<text x="252" y="%d" %s>%s</text>' % (y + 28, T, a if b else 'R 1 425.00')
        s += '<path d="M162 %d h76" stroke="%s" stroke-width="2" %s/>' % (y + 22, '#4cc38a' if b else '#e0a84a', '' if b else 'stroke-dasharray="5 4"')
        s += ('<circle cx="200" cy="%d" r="9" fill="#151a22" stroke="#4cc38a" stroke-width="2"/><path d="M195 %d l4 4 7-8" fill="none" stroke="#4cc38a" stroke-width="2"/>' % (y + 22, y + 22)) if b else '<circle cx="200" cy="%d" r="9" fill="#151a22" stroke="#e0a84a" stroke-width="2"/><text x="200" y="%d" text-anchor="middle" font-size="12" font-weight="700" fill="#e0a84a" font-family="Inter,sans-serif">!</text>' % (y + 22, y + 27)
    return s + '<text x="24" y="236" %s>Bank line</text><text x="238" y="236" %s>Ledger entry</text></svg>' % (D, D)
def healthcare():
    s = HEAD
    for j, d in enumerate(['Dr A', 'Dr B', 'Sr C']): s += '<text x="%d" y="40" text-anchor="middle" %s>%s</text>' % (108 + j * 98, T, d)
    book = {(0, 1), (0, 3), (1, 0), (1, 2), (2, 1), (2, 4)}
    for r in range(5):
        s += '<text x="14" y="%d" %s>%02d:00</text>' % (76 + r * 34, D, 8 + r)
        for j in range(3):
            on = (j, r) in book
            s += '<rect x="%d" y="%d" width="88" height="28" fill="%s" stroke="%s" %s/>' % (64 + j * 98, 56 + r * 34, 'var(--pa)' if on else 'none', 'var(--pa)' if on else '#313846', '' if on else 'stroke-dasharray="3 3"')
    return s + '</svg>'
def agri():
    s = HEAD + '<circle cx="330" cy="58" r="22" fill="none" stroke="#d9a441" stroke-width="2.5"/>'
    for i in range(5): s += '<path d="M-10 %d Q100 %d 200 %d T410 %d" fill="none" stroke="var(--pa)" stroke-width="2" opacity="%s"/>' % (130 + i * 18, 110 + i * 18, 140 + i * 18, 126 + i * 18, round(1 - i * .15, 2))
    s += '<rect x="36" y="42" width="84" height="42" fill="#151a22" stroke="#313846"/><path d="M36 63h84M64 42v42M92 42v42" stroke="#313846"/><path d="M78 84v20" stroke="#313846" stroke-width="3"/>'
    s += '<path d="M220 40c14 18 22 28 22 40a22 22 0 01-44 0c0-12 8-22 22-40z" fill="none" stroke="#6cb2ff" stroke-width="2.5"/>'
    return s + '<text x="24" y="236" %s>Sites, soil, water and energy</text></svg>' % D
V = {'ai-automation-platform': ai, 'erp-operations-platform': erp, 'security-digital-trust-platform': security, 'business-intelligence-platform': bi,
     'industrial-supply-chain-platform': industrial, 'fintech-payment-platform': fintech, 'healthcare-administration-platform': healthcare, 'agriculture-energy-infrastructure-platform': agri}
