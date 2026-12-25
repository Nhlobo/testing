/* ERP product: connected business record with lifecycle and audit trail. Synthetic data. */
(function () {
  var h = PV.h, zar = PV.zar;
  var steps = ['Requisition', 'Approval', 'Purchase order', 'Goods received', 'Invoice matched', 'Released for payment'];
  var S = { stage: 2, tab: 'lines', rec: 'PO-8811', lines: [{ d: 'Bolts M12 x 100 (box)', q: 80, r: 0, p: 285 }, { d: 'Nuts M12 (box)', q: 80, r: 0, p: 190 }, { d: 'Washers M12 (box)', q: 40, r: 0, p: 120 }], audit: [{ t: '2026-01-28 08:12', title: 'Requisition REQ-0402 created', text: 'S. Naidoo, Operations', kind: '' }, { t: '2026-01-28 14:40', title: 'Approved within limit', text: 'P. Khumalo, value R 42 800 needed a second approver', kind: 'ok' }, { t: '2026-01-29 09:03', title: 'Purchase order PO-8811 issued', text: 'To Highveld Fasteners, 30 day terms', kind: 'pa' }] };
  function total() { return S.lines.reduce(function (n, l) { return n + l.q * l.p; }, 0); }
  function stage(cx) {
    var st = h('ol', { class: 'er-steps', 'aria-label': 'Purchasing lifecycle' });
    steps.forEach(function (s, i) { st.appendChild(h('li', { class: i < S.stage ? 'done' : i === S.stage ? 'now' : '' }, h('button', { type: 'button', onclick: function () { S.tab = i === 3 ? 'receipts' : i === 1 ? 'approvals' : 'lines'; cx.refresh(); } }, h('i', null, i < S.stage ? '\u2713' : String(i + 1)), h('span', null, s)))); });
    return st;
  }
  function record(cx) {
    var tot = total(), recv = S.lines.reduce(function (n, l) { return n + l.r; }, 0), all = S.lines.reduce(function (n, l) { return n + l.q; }, 0);
    if (recv >= all && S.stage < 4) S.stage = 4;
    var tabs = [{ id: 'lines', label: 'Lines' }, { id: 'receipts', label: 'Goods received' }, { id: 'approvals', label: 'Approvals' }, { id: 'linked', label: 'Linked records' }, { id: 'audit', label: 'Audit trail' }];
    var body;
    if (S.tab === 'lines') body = PV.table([{ k: 'd', label: 'Item' }, { k: 'q', label: 'Ordered', align: 'r' }, { k: 'r', label: 'Received', align: 'r' }, { k: 'p', label: 'Unit price', align: 'r', fmt: function (v) { return zar(v, 2); } }, { k: 'v', label: 'Line total', align: 'r', fmt: function (v, r) { return zar(r.q * r.p, 2); } }], S.lines, { search: false });
    if (S.tab === 'receipts') {
      var f = h('div', { class: 'pv-grid' }, S.lines.map(function (l, i) {
        var open = l.q - l.r, errId = 'er-err-' + i, err = h('p', { class: 'er-err', id: errId, role: 'alert', hidden: true });
        var qty = h('input', { type: 'number', min: '1', value: String(Math.min(open, 40)), 'aria-label': 'Quantity received for ' + l.d, 'aria-describedby': errId, disabled: !open || S.stage < 2 });
        function receive() {
          var n = Number(qty.value), msg = '';
          if (qty.value === '' || !isFinite(n)) msg = 'Enter the quantity received.';
          else if (n % 1 !== 0 || n < 1) msg = 'Quantity must be a whole number of at least 1.';
          else if (n > open) msg = 'Only ' + open + ' still outstanding on the order. Over-receipts need a purchase order change.';
          err.textContent = msg; err.hidden = !msg; qty.setAttribute('aria-invalid', msg ? 'true' : 'false');
          if (msg) { qty.focus(); return; }
          l.r += n; if (S.stage < 3) S.stage = 3;
          S.audit.unshift({ t: 'Just now', title: 'Goods received: ' + n + ' \u00d7 ' + l.d, text: 'Stock updated in Bin A-04', kind: 'ok' }); cx.toast('Received ' + n + ' \u00d7 ' + l.d); cx.refresh();
        }
        return h('div', { class: 'er-rc' }, h('div', null, h('b', null, l.d), h('small', null, 'Received ' + l.r + ' of ' + l.q)), h('div', { class: 'in-bar', style: 'width:140px' }, h('i', { style: 'width:' + (l.r / l.q * 100) + '%' })),
          open ? h('div', { style: 'display:flex;gap:8px;align-items:center' }, qty, PV.btn('Receive', { disabled: S.stage < 2, on: receive })) : PV.chip('Complete', 'ok'), err);
      }));
      body = f;
    }
    if (S.tab === 'approvals') body = PV.timeline([{ t: '2026-01-28', title: 'Budget check', text: 'Operations: R 612 000 of R 900 000 spent. Order fits the budget.', kind: 'ok' }, { t: '2026-01-28', title: 'Approval limit', text: 'Value R 42 800 is above the R 25 000 single-approver limit. Second approver required.', kind: 'warn' }, { t: '2026-01-28', title: 'Second approver', text: 'Operations director approved', kind: 'ok' }]);
    if (S.tab === 'linked') body = h('div', { class: 'pv-grid pv-g3' }, [['Requisition', 'REQ-0402', 'Approved'], ['Supplier', 'Highveld Fasteners (SUP-014)', 'Preferred'], ['Stock items', 'STK-1001, STK-1004', 'Bin A-04']].map(function (x) { return h('button', { type: 'button', class: 'er-link', onclick: function () { cx.toast('Opening ' + x[1] + ' (demonstration)'); } }, h('small', null, x[0]), h('b', null, x[1]), PV.chip(x[2])); }));
    if (S.tab === 'audit') body = PV.timeline(S.audit);
    var stepAct = S.stage < 4 ? PV.btn(S.stage < 3 ? 'Receive goods' : 'Match supplier invoice', { kind: 'pri', on: function () { if (S.stage < 3) { S.tab = 'receipts'; } else { S.stage = 5; S.audit.unshift({ t: 'Just now', title: 'Invoice matched and released for payment', text: 'Three-way match: order, receipt, invoice', kind: 'ok' }); cx.toast('Three-way match passed'); } cx.refresh(); } }) : PV.chip(S.stage === 5 ? 'Released for payment' : 'Ready to match', 'ok');
    return h('div', { class: 'pv-grid' },
      h('div', { class: 'px-crumb' }, 'Procurement', ' / ', 'Purchase orders', ' / ', h('b', null, S.rec)),
      h('div', { class: 'er-head' }, h('div', null, h('h3', null, 'Highveld Fasteners'), h('p', { class: 'sec-note' }, 'Purchase order ' + S.rec + ' \u00b7 raised from REQ-0402 \u00b7 Operations \u00b7 delivery to Rustenburg depot')), h('div', { class: 'er-tot' }, h('small', null, 'Order value (excl. VAT)'), h('b', null, zar(tot, 2))), stepAct),
      stage(cx), PV.card(null, h('div', { class: 'pv-grid' }, PV.tabs(tabs, S.tab, function (t) { S.tab = t; cx.refresh(); }), body)));
  }
  PV.ext = PV.ext || {}; PV.ext.pending = { start: 'record', nav: [{ group: 'Procurement' }, { id: 'record', label: 'Purchase order record', title: 'Purchase order', icon: 'doc' }], views: { record: record } };
})();
