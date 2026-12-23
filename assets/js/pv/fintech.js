/* Mapengo Pay Console: payment operations preview. Test environment, synthetic data only. No real payments. */
(function () {
  var h = PV.h, zar = PV.zar;
  var tx = [
    { id: 'TXN-480221', time: '2026-02-03 09:12', merchant: 'Karoo Coffee Roasters', method: 'Card', amount: 245.5, status: 'Settled', ref: 'INV-1021' },
    { id: 'TXN-480220', time: '2026-02-03 09:08', merchant: 'Bluegum Hardware', method: 'Instant EFT', amount: 3180, status: 'Settled', ref: 'INV-0987' },
    { id: 'TXN-480219', time: '2026-02-03 08:57', merchant: 'Protea Pharmacy', method: 'Card', amount: 612.9, status: 'Pending', ref: 'INV-1103' },
    { id: 'TXN-480218', time: '2026-02-03 08:41', merchant: 'Highveld Auto Parts', method: 'Card', amount: 18950, status: 'Review', ref: 'INV-0954' },
    { id: 'TXN-480217', time: '2026-02-02 17:30', merchant: 'Karoo Coffee Roasters', method: 'Card', amount: 98, status: 'Failed', ref: 'INV-1020' },
    { id: 'TXN-480216', time: '2026-02-02 16:02', merchant: 'Cape Fynbos Gifts', method: 'Debit order', amount: 1450, status: 'Settled', ref: 'INV-1012' },
    { id: 'TXN-480215', time: '2026-02-02 14:11', merchant: 'Bluegum Hardware', method: 'Card', amount: 760.4, status: 'Refunded', ref: 'INV-0981' }
  ];
  var bank = [
    { id: 'B1', date: '02-03', text: 'DEMO BANK CR KAROO COFFEE', amt: 245.5 },
    { id: 'B2', date: '02-03', text: 'DEMO BANK CR BLUEGUM HW', amt: 3180 },
    { id: 'B3', date: '02-02', text: 'DEMO BANK CR CAPE FYNBOS', amt: 1450 },
    { id: 'B4', date: '02-02', text: 'DEMO BANK CR UNKNOWN REF 77', amt: 2300 }
  ];
  var led = [
    { id: 'L1', ref: 'INV-1021', who: 'Karoo Coffee Roasters', amt: 245.5 },
    { id: 'L2', ref: 'INV-0987', who: 'Bluegum Hardware', amt: 3180 },
    { id: 'L3', ref: 'INV-1012', who: 'Cape Fynbos Gifts', amt: 1425 },
    { id: 'L4', ref: 'INV-1044', who: 'Midrand Print Works', amt: 5200 }
  ];
  var invoices = [
    { id: 'INV-1103', cust: 'Protea Pharmacy', amount: 612.9, due: '2026-02-10', status: 'Awaiting payment' },
    { id: 'INV-1044', cust: 'Midrand Print Works', amount: 5200, due: '2026-01-28', status: 'Overdue' },
    { id: 'INV-1012', cust: 'Cape Fynbos Gifts', amount: 1425, due: '2026-02-05', status: 'Paid' },
    { id: 'INV-0954', cust: 'Highveld Auto Parts', amount: 18950, due: '2026-02-15', status: 'Awaiting payment' }
  ];
  var merchants = [
    { id: 'MER-014', name: 'Karoo Coffee Roasters', city: 'Graaff-Reinet', acct: 'Active', limit: 150000, month: 48210 },
    { id: 'MER-022', name: 'Bluegum Hardware', city: 'Pietermaritzburg', acct: 'Active', limit: 400000, month: 212940 },
    { id: 'MER-031', name: 'Highveld Auto Parts', city: 'Witbank', acct: 'Under review', limit: 250000, month: 96380 },
    { id: 'MER-040', name: 'Protea Pharmacy', city: 'Bloemfontein', acct: 'Active', limit: 200000, month: 71450 }
  ];
  var settle = [
    { id: 'SET-0203', date: '2026-02-03', gross: 148320.4, fees: 2224.81, net: 146095.59, status: 'Processing' },
    { id: 'SET-0202', date: '2026-02-02', gross: 131905.1, fees: 1978.58, net: 129926.52, status: 'Paid' },
    { id: 'SET-0131', date: '2026-01-31', gross: 162440, fees: 2436.6, net: 160003.4, status: 'Paid' }
  ];
  var K = { Settled: 'ok', Paid: 'ok', Active: 'ok', Pending: 'warn', Processing: 'warn', 'Awaiting payment': 'warn', 'Under review': 'warn', Review: 'warn', Failed: 'err', Overdue: 'err', Refunded: '' };
  function ch(v) { return PV.chip(v, K[v] || ''); }
  var S = { selB: null, selL: null, matched: [], exc: [] };
  var views = {
    overview: function (cx) {
      var settled = tx.filter(function (t) { return t.status === 'Settled'; }).reduce(function (n, t) { return n + t.amount; }, 0);
      var rev = tx.filter(function (t) { return t.status === 'Review' || t.status === 'Failed'; });
      var by = {}; tx.forEach(function (t) { by[t.method] = (by[t.method] || 0) + t.amount; });
      return h('div', { class: 'pv-grid' },
        PV.banner('info', 'Test environment. Transactions here are simulated. No money moves and no bank is connected.'),
        h('div', { class: 'pv-grid pv-g4 k' }, PV.kpi('Settled, last 2 days', zar(settled), tx.length + ' test transactions'), PV.kpi('Pending', zar(612.9), '1 transaction'), PV.kpi('Needs review', String(rev.length), 'Failed or flagged', 'warn'), PV.kpi('Unmatched bank lines', String(bank.length - S.matched.length), 'Open the reconciliation workspace', 'warn')),
        h('div', { class: 'pv-grid pv-g21' },
          PV.card('Latest transactions', PV.table([{ k: 'id', label: 'Transaction' }, { k: 'merchant', label: 'Merchant' }, { k: 'amount', label: 'Amount', align: 'r', fmt: function (v) { return zar(v, 2); } }, { k: 'status', label: 'Status', fmt: ch }], tx.slice(0, 5), { search: false, onRow: function (t) { cx.state.tx = t.id; cx.go('tx'); } })),
          PV.card('Value by payment method', PV.hbar(Object.keys(by).map(function (k) { return { l: k, v: by[k] }; }), { fmt: function (v) { return zar(v / 1000, 1) + ' k'; } }))));
    },
    tx: function (cx) {
      var t = PV.table([{ k: 'id', label: 'Transaction' }, { k: 'time', label: 'Time' }, { k: 'merchant', label: 'Merchant' }, { k: 'method', label: 'Method' }, { k: 'amount', label: 'Amount', align: 'r', fmt: function (v) { return zar(v, 2); } }, { k: 'status', label: 'Status', fmt: ch }],
        tx, { placeholder: 'Search transactions', selected: cx.state.tx, filters: [{ k: 'status', label: 'Status', options: ['Settled', 'Pending', 'Review', 'Failed', 'Refunded'] }, { k: 'method', label: 'Method', options: ['Card', 'Instant EFT', 'Debit order'] }], onRow: detail });
      function detail(r) {
        var tl = [{ t: r.time.slice(11), title: 'Payment initiated', text: r.method + ' via test gateway', kind: '' }];
        if (r.status !== 'Failed') tl.push({ t: '+2 s', title: 'Authorised', text: 'Test authorisation code A' + r.id.slice(-4), kind: 'ok' });
        if (r.status === 'Failed') tl.push({ t: '+2 s', title: 'Declined', text: 'Insufficient funds (simulated)', kind: 'err' });
        if (r.status === 'Settled') tl.push({ t: 'Next day', title: 'Included in settlement', text: 'Batch SET-0203', kind: 'ok' });
        if (r.status === 'Review') tl.push({ t: '+3 s', title: 'Held for review', text: 'Amount above merchant average ticket', kind: 'warn' });
        if (r.status === 'Refunded') tl.push({ t: '2026-02-03', title: 'Refunded in full', text: 'Approved by Finance', kind: 'warn' });
        var acts = [];
        if (r.status === 'Review') acts.push(PV.btn('Release payment', { kind: 'pri', on: function () { r.status = 'Pending'; cx.closePanel(); cx.refresh(); cx.toast(r.id + ' released. Status is pending.'); } }), PV.btn('Decline', { kind: 'dng', on: function () { r.status = 'Failed'; cx.closePanel(); cx.refresh(); cx.toast(r.id + ' declined', 'warn'); } }));
        if (r.status === 'Settled') acts.push(PV.btn('Refund in full', { on: function () { r.status = 'Refunded'; cx.closePanel(); cx.refresh(); cx.toast('Simulated refund of ' + zar(r.amount, 2) + ' recorded'); } }));
        cx.openPanel(r.id, h('div', { class: 'pv-grid' }, h('div', { class: 'ft-amt' }, zar(r.amount, 2), ch(r.status)), PV.kv([['Merchant', r.merchant], ['Method', r.method], ['Invoice', r.ref], ['Environment', 'Test']]), h('h3', { class: 'in-h3' }, 'Event history'), PV.timeline(tl)), acts.length ? acts : null);
      }
      return PV.card('Payment records', t);
    },
    recon: function (cx) {
      var mb = S.matched.map(function (m) { return m.b; }), ml = S.matched.map(function (m) { return m.l; });
      var uB = bank.filter(function (b) { return mb.indexOf(b.id) < 0; }), uL = led.filter(function (l) { return ml.indexOf(l.id) < 0; });
      function side(title, items, key, lab) {
        var box = h('div', { class: 'ft-rl' });
        items.forEach(function (x) { box.appendChild(h('button', { type: 'button', class: 'ft-r' + (S[key] === x.id ? ' on' : ''), 'aria-pressed': S[key] === x.id ? 'true' : 'false', onclick: function () { S[key] = S[key] === x.id ? null : x.id; cx.refresh(); } }, h('span', null, h('b', null, lab(x)), h('small', null, x.date || x.who)), h('b', { class: 'ft-n' }, zar(x.amt, 2)))); });
        if (!items.length) box.appendChild(PV.empty('Nothing left to match'));
        return PV.card(title, box);
      }
      var b = bank.filter(function (x) { return x.id === S.selB; })[0], l = led.filter(function (x) { return x.id === S.selL; })[0];
      var diff = b && l ? Math.round((b.amt - l.amt) * 100) / 100 : null;
      var act = h('div', { class: 'pv-row' }, PV.btn(diff === 0 ? 'Match' : 'Match with variance', { kind: 'pri', disabled: !(b && l), on: function () { S.matched.push({ b: b.id, l: l.id, d: diff }); if (diff) S.exc.push({ id: 'EXC-' + (100 + S.exc.length), text: b.text + ' vs ' + l.ref, diff: diff, open: true }); cx.toast(diff ? 'Matched with a variance of ' + zar(diff, 2) + '. Added to exceptions.' : 'Matched ' + l.ref, diff ? 'warn' : ''); S.selB = S.selL = null; cx.refresh(); } }),
        diff != null ? h('span', { class: 'pv-chip ' + (diff === 0 ? 'ok' : 'warn') }, diff === 0 ? 'Amounts agree' : 'Difference ' + zar(diff, 2)) : h('span', { class: 'sec-note' }, 'Select one bank line and one ledger entry.'));
      var exc = S.exc.length ? PV.card('Exceptions', PV.table([{ k: 'id', label: 'Exception' }, { k: 'text', label: 'Items' }, { k: 'diff', label: 'Variance', align: 'r', fmt: function (v) { return zar(v, 2); } }, { k: 'open', label: 'Status', fmt: function (v) { return v ? PV.chip('Open', 'warn') : PV.chip('Resolved', 'ok'); } }], S.exc, { search: false, onRow: function (e) { if (e.open) { e.open = false; cx.refresh(); cx.toast(e.id + ' resolved with a note to Finance'); } } })) : null;
      return h('div', { class: 'pv-grid' }, PV.banner(uB.length || uL.length ? 'warn' : 'ok', uB.length || uL.length ? uB.length + ' bank lines and ' + uL.length + ' ledger entries are still unmatched.' : 'Everything is matched for this period.'),
        h('div', { class: 'pv-grid pv-g2' }, side('Bank statement lines', uB, 'selB', function (x) { return x.text; }), side('Ledger entries', uL, 'selL', function (x) { return x.ref; })), PV.card(null, act), exc);
    },
    inv: function (cx) {
      return PV.card('Invoices and payment status', PV.table([{ k: 'id', label: 'Invoice' }, { k: 'cust', label: 'Customer' }, { k: 'amount', label: 'Amount', align: 'r', fmt: function (v) { return zar(v, 2); } }, { k: 'due', label: 'Due' }, { k: 'status', label: 'Status', fmt: ch }], invoices, { placeholder: 'Search invoices', filters: [{ k: 'status', label: 'Status', options: ['Paid', 'Awaiting payment', 'Overdue'] }],
        onRow: function (i) { cx.openPanel(i.id, PV.kv([['Customer', i.cust], ['Amount', zar(i.amount, 2)], ['Due', i.due], ['Status', ch(i.status)], ['Pay link', 'Test checkout']]), i.status === 'Paid' ? null : [PV.btn('Send reminder', { kind: 'pri', on: function () { cx.closePanel(); cx.toast('Reminder prepared for ' + i.cust + ' by email and WhatsApp'); } }), PV.btn('Record payment', { on: function () { i.status = 'Paid'; cx.closePanel(); cx.refresh(); cx.toast(i.id + ' marked as paid'); } })]); } }));
    },
    merch: function (cx) {
      return PV.card('Merchants and accounts', PV.table([{ k: 'id', label: 'Merchant ID' }, { k: 'name', label: 'Name', fmt: function (v) { return h('b', null, v); } }, { k: 'city', label: 'City' }, { k: 'acct', label: 'Account', fmt: ch }, { k: 'limit', label: 'Monthly limit', align: 'r', fmt: function (v) { return zar(v); } }, { k: 'month', label: 'This month', align: 'r', fmt: function (v) { return zar(v); } }], merchants, { placeholder: 'Search merchants',
        onRow: function (m) { var pct = Math.round(m.month / m.limit * 100); cx.openPanel(m.name, h('div', { class: 'pv-grid' }, PV.kv([['Merchant ID', m.id], ['City', m.city], ['Account', ch(m.acct)], ['Monthly limit', zar(m.limit)], ['Used this month', zar(m.month) + ' (' + pct + '%)']]), PV.hbar([{ l: 'Limit used', v: pct, c: pct > 80 ? 'var(--warn)' : '' }, { l: 'Remaining', v: 100 - pct }], { fmt: function (v) { return v + '%'; } })), m.acct === 'Under review' ? [PV.btn('Approve account', { kind: 'pri', on: function () { m.acct = 'Active'; cx.closePanel(); cx.refresh(); cx.toast(m.name + ' approved'); } })] : null); } }));
    },
    settle: function (cx) {
      return PV.card('Settlement batches', PV.table([{ k: 'id', label: 'Batch' }, { k: 'date', label: 'Date' }, { k: 'gross', label: 'Gross', align: 'r', fmt: function (v) { return zar(v, 2); } }, { k: 'fees', label: 'Fees', align: 'r', fmt: function (v) { return zar(v, 2); } }, { k: 'net', label: 'Net payout', align: 'r', fmt: function (v) { return zar(v, 2); } }, { k: 'status', label: 'Status', fmt: ch }], settle, { search: false, onRow: function (s) { cx.openPanel(s.id, PV.kv([['Date', s.date], ['Gross', zar(s.gross, 2)], ['Fees (1.5%)', zar(s.fees, 2)], ['Net payout', zar(s.net, 2)], ['Status', ch(s.status)]])); } }));
    },
    report: function (cx) {
      var rows = [{ d: '2026-02-03', n: 214, v: 148320.4, f: 14 }, { d: '2026-02-02', n: 188, v: 131905.1, f: 9 }, { d: '2026-01-31', n: 231, v: 162440, f: 11 }, { d: '2026-01-30', n: 207, v: 139870.25, f: 12 }];
      var csv = function () { var t = 'date,transactions,value_zar,failed\n' + rows.map(function (r) { return [r.d, r.n, r.v, r.f].join(','); }).join('\n'); var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/csv' })); a.download = 'daily-summary-demo.csv'; a.click(); cx.toast('Demonstration CSV downloaded'); };
      return PV.card('Daily payment summary', PV.table([{ k: 'd', label: 'Date' }, { k: 'n', label: 'Transactions', align: 'r' }, { k: 'v', label: 'Value', align: 'r', fmt: function (v) { return zar(v, 2); } }, { k: 'f', label: 'Failed', align: 'r' }], rows, { search: false, actions: [PV.btn('Download CSV', { icon: 'download', on: csv })] }));
    }
  };
  PV.mount(document.getElementById('pv-root'), {
    brand: 'Mapengo Pay', mark: 'P', accent: '#0e6b5a', theme: 'light', layout: 'top', env: 'TEST ENVIRONMENT',
    user: { name: 'Nomsa Dlamini', role: 'Finance operations' }, searchHint: 'Search transactions', notice: 'No live payments. This is a test environment.',
    onSearch: function (q, cx) { cx.go('tx'); },
    nav: [{ id: 'overview', label: 'Overview', icon: 'home' }, { id: 'tx', label: 'Payments', icon: 'card', title: 'Payments' }, { id: 'recon', label: 'Reconciliation', icon: 'check' }, { id: 'inv', label: 'Invoices', icon: 'doc' }, { id: 'merch', label: 'Merchants', icon: 'users' }, { id: 'settle', label: 'Settlements', icon: 'download' }, { id: 'report', label: 'Reports', icon: 'chart' }],
    views: views
  });
})();
