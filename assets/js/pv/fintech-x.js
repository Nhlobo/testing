/* Fintech product: double-entry ledger with audit trail and settlement calendar. Synthetic, test environment. */
(function () {
  var h = PV.h, zar = PV.zar;
  var rows = [
    { id: 'J-90412', date: '2026-02-03', ref: 'TXN-480221', desc: 'Card sale, Karoo Coffee Roasters', acct: '1100 Clearing', dr: 245.5, cr: 0 },
    { id: 'J-90413', date: '2026-02-03', ref: 'TXN-480221', desc: 'Card sale, Karoo Coffee Roasters', acct: '4000 Merchant payable', dr: 0, cr: 245.5 },
    { id: 'J-90414', date: '2026-02-03', ref: 'TXN-480220', desc: 'Instant EFT, Bluegum Hardware', acct: '1100 Clearing', dr: 3180, cr: 0 },
    { id: 'J-90415', date: '2026-02-03', ref: 'TXN-480220', desc: 'Instant EFT, Bluegum Hardware', acct: '4000 Merchant payable', dr: 0, cr: 3180 },
    { id: 'J-90416', date: '2026-02-02', ref: 'SET-0202', desc: 'Settlement paid to merchants', acct: '4000 Merchant payable', dr: 129926.52, cr: 0 },
    { id: 'J-90417', date: '2026-02-02', ref: 'SET-0202', desc: 'Settlement paid to merchants', acct: '1000 Bank (test)', dr: 0, cr: 129926.52 },
    { id: 'J-90418', date: '2026-02-02', ref: 'TXN-480215', desc: 'Refund, Bluegum Hardware', acct: '4000 Merchant payable', dr: 760.4, cr: 0 },
    { id: 'J-90419', date: '2026-02-02', ref: 'TXN-480215', desc: 'Refund, Bluegum Hardware', acct: '1100 Clearing', dr: 0, cr: 760.4 }
  ];
  var sets = { 2: ['SET-0202', 'Paid', 129926.52], 3: ['SET-0203', 'Processing', 146095.59], 4: ['SET-0204', 'Scheduled', 0], 6: ['SET-0206', 'Scheduled', 0], 9: ['SET-0209', 'Scheduled', 0], 10: ['SET-0210', 'Scheduled', 0] };
  var S = { sel: null, q: '' };
  function ledger(cx) {
    var bal = 0, tr = h('tbody');
    var list = rows.filter(function (r) { return !S.q || JSON.stringify(r).toLowerCase().indexOf(S.q) > -1; });
    list.forEach(function (r) { bal += r.dr - r.cr; tr.appendChild(h('tr', { tabindex: 0, class: S.sel === r.id ? 'sel' : '', onclick: function () { S.sel = r.id; audit(cx, r); cx.refresh(); } }, h('td', null, r.date), h('td', null, r.id), h('td', null, r.ref), h('td', { class: 'wrap' }, r.desc), h('td', null, r.acct), h('td', { class: 'r' }, r.dr ? zar(r.dr, 2).slice(2) : ''), h('td', { class: 'r' }, r.cr ? zar(r.cr, 2).slice(2) : ''), h('td', { class: 'r' }, (bal < 0 ? '(' : '') + zar(Math.abs(bal), 2).slice(2) + (bal < 0 ? ')' : '')))); });
    var th = h('thead', null, h('tr', null, ['Date', 'Journal', 'Reference', 'Description', 'Account', 'Debit (R)', 'Credit (R)', 'Running (R)'].map(function (x, i) { return h('th', { class: i > 4 ? 'r' : '' }, x); })));
    var dr = list.reduce(function (n, r) { return n + r.dr; }, 0), cr = list.reduce(function (n, r) { return n + r.cr; }, 0);
    var q = h('input', { type: 'search', placeholder: 'Filter journals by reference, account or text', value: S.q, 'aria-label': 'Filter ledger', oninput: function () { S.q = q.value.toLowerCase(); cx.refresh(); } });
    return h('div', { class: 'fx-led' }, h('div', { class: 'fx-bar' }, h('b', null, 'General ledger \u00b7 Clearing and merchant payable'), h('label', { class: 'pv-s' }, PV.icon('search', 15), q), PV.chip('Test ledger', 'warn')),
      h('div', { class: 'pv-tw' }, h('table', { class: 'pv-t fx-t' }, th, tr, h('tfoot', null, h('tr', null, h('td', { colspan: 5 }, 'Totals'), h('td', { class: 'r' }, zar(dr, 2).slice(2)), h('td', { class: 'r' }, zar(cr, 2).slice(2)), h('td', { class: 'r' }, dr === cr ? 'Balanced' : 'Difference ' + zar(dr - cr, 2)))))),
      h('p', { class: 'ai-note', style: 'padding:0 16px' }, 'Select a journal line to see its audit trail. Debits and credits are shown as accountants read them.'));
  }
  function audit(cx, r) {
    cx.openPanel(r.id, h('div', { class: 'pv-grid' }, PV.kv([['Reference', r.ref], ['Account', r.acct], ['Debit', r.dr ? zar(r.dr, 2) : 'None'], ['Credit', r.cr ? zar(r.cr, 2) : 'None']]), h('h3', { class: 'in-h3' }, 'Audit trail'), PV.timeline([{ t: r.date + ' 09:12', title: 'Journal created by the payment engine', text: 'Rule: card sale posting v2', kind: '' }, { t: r.date + ' 09:12', title: 'Balanced check passed', text: 'Debits equal credits for ' + r.ref, kind: 'ok' }, { t: r.date + ' 23:59', title: 'Locked at day end', text: 'No edits after lock. Corrections need a reversing journal.', kind: 'pa' }])));
  }
  function calendar(cx) {
    var g = h('div', { class: 'fx-cal', role: 'grid' }); ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].forEach(function (d) { g.appendChild(h('div', { class: 'fx-h' }, d)); });
    for (var d = 1; d <= 28; d++) { (function (d) { var s = sets[d]; var wk = (d - 1) % 7 > 4; g.appendChild(h('button', { type: 'button', class: 'fx-d' + (s ? ' has' : '') + (wk ? ' wk' : ''), disabled: !s, onclick: function () { cx.openPanel(s[0], PV.kv([['Settlement date', '2026-02-' + (d < 10 ? '0' : '') + d], ['Status', PV.chip(s[1], s[1] === 'Paid' ? 'ok' : s[1] === 'Processing' ? 'warn' : '')], ['Net payout', s[2] ? zar(s[2], 2) : 'Calculated at cut-off'], ['Cut-off', 'Previous day 23:59']])); } }, h('b', null, String(d)), s ? h('small', null, s[0] + ' \u00b7 ' + s[1]) : null)); })(d); }
    return h('div', { class: 'pv-grid' }, PV.card('Settlement calendar, February 2026', g), h('p', { class: 'ai-note' }, 'Settlements run on business days. Select a highlighted day for its batch.'));
  }
  PV.ext = PV.ext || {}; PV.ext.pending = { start: 'ledger', bleed: ['ledger'], nav: [{ id: 'ledger', label: 'Ledger', title: 'Ledger', icon: 'list' }, { id: 'calendar', label: 'Settlement calendar', title: 'Settlement calendar', icon: 'calendar' }], views: { ledger: ledger, calendar: calendar } };
})();
