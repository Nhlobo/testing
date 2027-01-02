/* AI product: document review workbench and workflow canvas. Synthetic data. */
(function () {
  var h = PV.h, zar = PV.zar;
  var docs = [
    { id: 'KP-77120', kind: 'Supplier invoice', from: 'Karoo Packaging (Pty) Ltd', total: 12480, status: 'Needs review', fields: [['Supplier', 'Karoo Packaging (Pty) Ltd', 98], ['Invoice number', 'KP-77120', 97], ['Invoice date', '2026-02-03', 95], ['Subtotal', '10852.17', 91], ['VAT 15%', '1627.83', 64], ['Total', '12480.00', 93]], v2: 'Bank details changed since the last invoice from this supplier.' },
    { id: 'BG-2210', kind: 'Supplier invoice', from: 'Bluegum Power Services', total: 42600, status: 'Needs review', fields: [['Supplier', 'Bluegum Power Services', 99], ['Invoice number', 'BG-2210', 96], ['Invoice date', '2026-02-02', 97], ['Subtotal', '37043.48', 94], ['VAT 15%', '5556.52', 95], ['Total', '42600.00', 96]], v2: 'Amount is above the R 25 000 single-approver limit.' },
    { id: 'MS-0031', kind: 'Service agreement', from: 'Midrand Security Services', total: 0, status: 'Approved', fields: [['Counterparty', 'Midrand Security Services', 99], ['Term', '24 months', 92], ['Notice period', '60 days', 71], ['Auto-renewal', 'Yes', 88]], v2: 'Notice period was corrected by a reviewer from 30 to 60 days.' }
  ];
  var S = { id: 'KP-77120', ver: 'ai', log: {} };
  function cur() { return docs.filter(function (d) { return d.id === S.id; })[0]; }
  var nodes = [
    { id: 'n1', x: 30, y: 90, t: 'Email intake', d: 'Documents arriving at accounts@ are collected here.', who: 'System' },
    { id: 'n2', x: 200, y: 90, t: 'Extract fields', d: 'The model reads supplier, dates, amounts and line items and scores its confidence.', who: 'AI model' },
    { id: 'n3', x: 370, y: 40, t: 'Under limit?', d: 'Documents with a total at or below the limit and no flags go straight to posting.', who: 'Rule' },
    { id: 'n4', x: 370, y: 150, t: 'Human review', d: 'Anything above the limit, flagged or below the confidence floor goes to a named reviewer.', who: 'Reviewer' },
    { id: 'n5', x: 540, y: 90, t: 'Post to ledger', d: 'Approved documents are posted. The decision and the person are written to the audit log.', who: 'Integration' }
  ];
  var edges = [['n1', 'n2'], ['n2', 'n3'], ['n2', 'n4'], ['n3', 'n5'], ['n4', 'n5']];
  function bench(cx) {
    var d = cur();
    var queue = h('div', { class: 'px-pane' }, h('div', { class: 'px-ph' }, 'Queue \u00b7 ' + docs.filter(function (x) { return x.status === 'Needs review'; }).length + ' to review'),
      docs.map(function (x) { return h('button', { type: 'button', class: 'px-item' + (x.id === S.id ? ' on' : ''), onclick: function () { S.id = x.id; cx.refresh(); } }, h('b', null, x.id + ' \u00b7 ' + x.kind), h('small', null, x.from), PV.chip(x.status, x.status === 'Approved' ? 'ok' : 'warn')); }));
    var low = d.fields.filter(function (f) { return f[2] < 80; });
    var pap = h('div', { class: 'ai-paper' }, h('div', { class: 'ph' }, h('b', null, d.from), h('span', null, d.kind.toUpperCase())));
    d.fields.forEach(function (f, i) { pap.appendChild(h('div', { class: 'hl' + (f[2] < 80 ? ' on' : ''), 'data-f': i }, f[0] + ': ' + f[1])); });
    var ver = h('div', { class: 'pv-tabs' }, [['ai', 'AI extraction'], ['v2', 'Reviewer notes']].map(function (t) { return h('button', { type: 'button', role: 'tab', 'aria-selected': S.ver === t[0] ? 'true' : 'false', onclick: function () { S.ver = t[0]; cx.refresh(); } }, t[1]); }));
    var centre = h('div', { class: 'px-pane', style: 'padding:0' }, h('div', { class: 'px-ph' }, 'Document \u00b7 ' + d.id), ver, h('div', { style: 'padding:16px' }, S.ver === 'ai' ? pap : PV.banner('info', d.v2), h('p', { class: 'ai-note' }, 'Highlighted fields are below the 80% confidence floor and need a person to confirm.')));
    var ack = false, inputs = [], form = h('div', { class: 'ai-fields' });
    d.fields.forEach(function (f, i) { var inp = h('input', { value: f[1], 'aria-label': f[0] }); inputs.push(inp); form.appendChild(h('label', { class: 'ai-f' }, h('span', null, f[0], h('span', { class: 'conf', style: 'color:' + (f[2] < 80 ? 'var(--warn)' : 'var(--ok)') }, h('span', { class: 'bar' }, h('i', { style: 'width:' + f[2] + '%' })), h('b', null, f[2] + '%'))), inp)); });
    var done = d.status === 'Approved';
    var ok = PV.btn('Approve and post', { kind: 'pri', disabled: done, on: function () { if (low.length && !S.log[d.id + 'a']) { cx.toast('Confirm the highlighted fields first', 'warn'); return; } d.status = 'Approved'; cx.toast(d.id + ' approved by ' + 'Nomsa Dlamini and posted'); cx.refresh(); } });
    var chk = low.length && !done ? h('label', { class: 'ai-ack' }, h('input', { type: 'checkbox', onchange: function (e) { S.log[d.id + 'a'] = e.target.checked; } }), 'I have checked ' + low.map(function (x) { return x[0]; }).join(', ') + ' against the document') : null;
    var right = h('div', { class: 'px-pane' }, h('div', { class: 'px-ph' }, 'Extracted fields'), h('div', { style: 'padding:16px;display:grid;gap:14px' }, form, chk, h('div', { class: 'pv-row' }, ok, PV.btn('Send back', { disabled: done, on: function () { cx.toast(d.id + ' returned to the supplier contact'); } })), h('p', { class: 'ai-note' }, 'The AI proposes. Only a named reviewer can approve, and the decision is logged.')));
    var tl = PV.timeline([{ t: '09:01', title: 'Received by email', kind: '' }, { t: '09:01', title: 'Fields extracted', text: d.fields.length + ' fields, lowest confidence ' + Math.min.apply(null, d.fields.map(function (f) { return f[2]; })) + '%', kind: 'pa' }, done ? { t: 'Now', title: 'Approved by a reviewer', kind: 'ok' } : { t: 'Waiting', title: 'Awaiting a reviewer', kind: 'warn' }]);
    var wrap = h('div', { class: 'px-split', style: 'grid-template-columns:240px minmax(0,1fr) 340px;grid-template-rows:minmax(0,1fr) 128px' }, queue, centre, right);
    var foot = h('div', { class: 'px-pane', style: 'grid-column:1/-1;border-top:1px solid var(--line);padding:10px 16px' }, h('div', { class: 'px-ph', style: 'position:static;padding:0 0 6px;border:0' }, 'Execution timeline'), tl);
    foot.style.overflow = 'auto'; wrap.appendChild(foot); return wrap;
  }
  function canvas(cx) {
    var sel = S.node || 'n3', N = nodes.filter(function (n) { return n.id === sel; })[0];
    var svg = '<svg viewBox="0 0 700 250" class="ai-cv" role="img" aria-label="Workflow canvas">';
    edges.forEach(function (e) { var a = nodes.filter(function (n) { return n.id === e[0]; })[0], b = nodes.filter(function (n) { return n.id === e[1]; })[0]; svg += '<path d="M' + (a.x + 120) + ' ' + (a.y + 25) + ' C' + (a.x + 150) + ' ' + (a.y + 25) + ',' + (b.x - 30) + ' ' + (b.y + 25) + ',' + b.x + ' ' + (b.y + 25) + '" fill="none" stroke="#5b6577" stroke-width="2"/>'; });
    nodes.forEach(function (n) { svg += '<g class="cvn' + (n.id === sel ? ' on' : '') + '" data-id="' + n.id + '" tabindex="0" role="button" aria-label="' + n.t + '"><rect x="' + n.x + '" y="' + n.y + '" width="120" height="50"/><text x="' + (n.x + 60) + '" y="' + (n.y + 21) + '" text-anchor="middle">' + n.t + '</text><text x="' + (n.x + 60) + '" y="' + (n.y + 39) + '" text-anchor="middle" class="s">' + n.who + '</text></g>'; });
    var box = h('div', { class: 'px-pane', style: 'border:0' }); box.innerHTML = svg + '</svg>';
    [].forEach.call(box.querySelectorAll('.cvn'), function (g) { var f = function () { S.node = g.getAttribute('data-id'); cx.refresh(); }; g.addEventListener('click', f); g.addEventListener('keydown', function (e) { if (e.key === 'Enter') f(); }); });
    var thr = h('input', { type: 'number', value: S.thr || 25000, step: 5000, 'aria-label': 'Approval limit in rand', onchange: function () { S.thr = +this.value; cx.refresh(); } });
    var cfgp = h('div', { class: 'px-pane', style: 'padding:16px;display:grid;gap:12px;align-content:start' }, h('div', { class: 'px-ph', style: 'margin:-16px -16px 0' }, 'Step settings'), h('h3', null, N.t), h('p', null, N.d), PV.kv([['Performed by', N.who], ['Step ID', N.id]]),
      sel === 'n3' ? h('label', { class: 'ai-f' }, 'Approval limit (R)', thr) : null,
      h('div', { class: 'ai-note' }, 'Routing now: ' + docs.map(function (d) { return d.id + ' (' + zar(d.total || 0) + ') goes to ' + ((d.total || 0) <= (S.thr || 25000) && !d.fields.some(function (f) { return f[2] < 80; }) ? 'posting' : 'human review'); }).join('; ') + '.'));
    return h('div', { class: 'px-split', style: 'grid-template-columns:minmax(0,1fr) 320px' }, box, cfgp);
  }
  PV.ext = PV.ext || {}; PV.ext.pending = { redirect: { review: 'bench', flows: 'canvas' }, drop: ['review', 'flows'], layout: 'rail', start: 'bench', bleed: ['bench', 'canvas'], nav: [{ id: 'bench', label: 'Review workbench', title: 'Review workbench', icon: 'eye' }, { id: 'canvas', label: 'Workflow canvas', title: 'Workflow canvas', icon: 'flow' }], views: { bench: bench, canvas: canvas } };
})();
