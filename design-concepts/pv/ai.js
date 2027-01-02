(function () {
  var h = PV.h, zar = PV.zar;
  var docs = [
    { id: 'DOC-2041', type: 'Supplier invoice', party: 'Karoo Packaging (Pty) Ltd', recv: '08:12', amount: 12480, conf: 94, status: 'Needs review', fields: { supplier: ['Karoo Packaging (Pty) Ltd', 98], inv: ['KP-77120', 97], date: ['2026-02-03', 95], sub: [10852.17, 92], vat: [1627.83, 94], total: [12480, 96], bank: ['FNB \u2022\u2022\u2022 4471', 62] } },
    { id: 'DOC-2040', type: 'Supplier invoice', party: 'Highveld Fasteners', recv: '07:58', amount: 3920.5, conf: 99, status: 'Approved', fields: { supplier: ['Highveld Fasteners', 99], inv: ['HF-30918', 99], date: ['2026-02-03', 99], sub: [3409.13, 99], vat: [511.37, 99], total: [3920.5, 99], bank: ['Nedbank \u2022\u2022\u2022 0932', 98] } },
    { id: 'DOC-2039', type: 'Contract', party: 'Lowveld Logistics CC', recv: '07:41', amount: 186000, conf: 81, status: 'Needs review', fields: { supplier: ['Lowveld Logistics CC', 90], inv: ['MSA-2026-014', 88], date: ['2026-01-30', 84], sub: [161739.13, 70], vat: [24260.87, 70], total: [186000, 82], bank: ['Standard Bank \u2022\u2022\u2022 7716', 71] } },
    { id: 'DOC-2038', type: 'Supplier invoice', party: 'Coastal Cleaning Services', recv: '07:20', amount: 5600, conf: 58, status: 'Exception', fields: { supplier: ['Coastal Cleaning Services', 91], inv: ['CCS-0412', 64], date: ['2026-02-02', 77], sub: [4869.57, 55], vat: [800, 40], total: [5600, 80], bank: ['Capitec \u2022\u2022\u2022 2208', 52] } },
    { id: 'DOC-2037', type: 'Expense claim', party: 'T. Mokoena (Operations)', recv: 'Yesterday', amount: 1845.9, conf: 96, status: 'Approved', fields: { supplier: ['T. Mokoena', 99], inv: ['EXP-0098', 95], date: ['2026-02-02', 96], sub: [1605.13, 95], vat: [240.77, 95], total: [1845.9, 97], bank: ['\u2014', 100] } },
    { id: 'DOC-2036', type: 'Supplier invoice', party: 'Karoo Packaging (Pty) Ltd', recv: 'Yesterday', amount: 12480, conf: 91, status: 'Exception', fields: { supplier: ['Karoo Packaging (Pty) Ltd', 98], inv: ['KP-77120', 97], date: ['2026-02-03', 95], sub: [10852.17, 92], vat: [1627.83, 94], total: [12480, 96], bank: ['FNB \u2022\u2022\u2022 4471', 90] } }
  ];
  var exceptions = [
    { id: 'EX-311', doc: 'DOC-2038', issue: 'VAT does not equal 15% of subtotal', owner: 'Unassigned', age: '1 h', sev: 'warn', open: true },
    { id: 'EX-310', doc: 'DOC-2036', issue: 'Possible duplicate of DOC-2041 (same invoice number)', owner: 'Unassigned', age: '19 h', sev: 'err', open: true },
    { id: 'EX-309', doc: 'DOC-2039', issue: 'Contract value above R150\u00a0000 needs finance director', owner: 'N. Dlamini', age: '2 h', sev: 'warn', open: true }
  ];
  var activity = [
    { id: 1, t: '08:14', who: 'AI', act: 'Extracted 7 fields from DOC-2041', detail: 'Lowest confidence: bank account (62%)' },
    { id: 2, t: '08:14', who: 'System', act: 'Routed DOC-2041 to Finance review', detail: 'Rule: amount above R10\u00a0000' },
    { id: 3, t: '07:59', who: 'AI', act: 'Auto-approved DOC-2040', detail: 'All fields above 95%, amount under R5\u00a0000' },
    { id: 4, t: '07:42', who: 'Person', act: 'N. Dlamini opened DOC-2039', detail: 'Contract review' },
    { id: 5, t: '07:21', who: 'AI', act: 'Flagged DOC-2038 as exception', detail: 'VAT and subtotal mismatch' },
    { id: 6, t: 'Yesterday', who: 'Person', act: 'T. Mokoena submitted expense claim', detail: 'Mobile upload' },
    { id: 7, t: 'Yesterday', who: 'System', act: 'Duplicate check ran on DOC-2036', detail: 'Matched invoice number KP-77120' }
  ];
  var S = { doc: 'DOC-2041', thr: 10000 };
  var kind = { 'Needs review': 'warn', Approved: 'ok', Exception: 'err', Rejected: 'err', Correction: 'pa' };
  function confBar(c) { var k = c >= 90 ? 'ok' : c >= 70 ? 'warn' : 'err'; return h('span', { class: 'conf ' + k, title: c + '% confidence' }, h('span', { class: 'bar' }, h('i', { style: 'width:' + c + '%' })), h('b', null, c + '%')); }
  function find(id) { return docs.filter(function (d) { return d.id === id; })[0]; }

  var views = {
    queue: function (cx) {
      var pend = docs.filter(function (d) { return d.status === 'Needs review'; }).length, ex = exceptions.filter(function (e) { return e.open; }).length;
      var tbl = PV.table([
        { k: 'id', label: 'Document' }, { k: 'type', label: 'Type' }, { k: 'party', label: 'From' }, { k: 'recv', label: 'Received' },
        { k: 'amount', label: 'Amount', align: 'r', fmt: function (v) { return zar(v, 2); } }, { k: 'conf', label: 'Confidence', fmt: confBar },
        { k: 'status', label: 'Status', fmt: function (v) { return PV.chip(v, kind[v]); } }
      ], docs, { placeholder: 'Search documents', filters: [{ k: 'status', label: 'Status', options: ['Needs review', 'Exception', 'Approved', 'Correction', 'Rejected'] }, { k: 'type', label: 'Type', options: ['Supplier invoice', 'Contract', 'Expense claim'] }], onRow: function (r) { S.doc = r.id; cx.go('review'); } });
      return h('div', { class: 'pv-grid', style: 'gap:16px' },
        h('div', { class: 'pv-grid pv-g4 k' }, PV.kpi('Awaiting review', pend, 'Assigned to Finance'), PV.kpi('Exceptions open', ex, 'Need a person', 'warn'), PV.kpi('Auto-processed today', 1, 'Above 95% confidence', 'ok'), PV.kpi('Average confidence', '86%', 'Across 6 documents')),
        h('div', { class: 'pv-grid pv-g21' }, PV.card('Document queue', tbl),
          PV.card('Intake and processing', h('div', { class: 'ai-status' },
            [['Shared mailbox intake', 'Operational', 'ok'], ['Mobile uploads', 'Operational', 'ok'], ['Extraction service', 'Operational', 'ok'], ['Accounting export', 'Paused: awaiting approval', 'warn'], ['Duplicate checker', 'Operational', 'ok']].map(function (r) { return h('div', null, h('span', null, r[0]), PV.chip(r[1], r[2])); }),
            h('p', { class: 'ai-note' }, 'Status shown for demonstration. Click a document to review what the AI extracted.')))));
    },
    review: function (cx) {
      var d = find(S.doc), F = d.fields, edit = {};
      var vals = function (k) { return edit[k] != null ? edit[k] : F[k][0]; };
      var paper = h('div', { class: 'ai-paper' }, h('div', { class: 'ph' }, h('b', null, F.supplier[0]), h('span', null, 'TAX INVOICE')), h('div', { class: 'hl', 'data-k': 'inv' }, 'Invoice no. ' + F.inv[0]), h('div', { class: 'hl', 'data-k': 'date' }, 'Date ' + F.date[0]),
        h('div', { class: 'ai-ln' }, 'Corrugated cartons, 200 \u00d7 R54.26'), h('div', { class: 'ai-ln' }, 'Pallet wrap, 40 rolls'), h('div', { class: 'ai-ln' }, 'Delivery, Gauteng'),
        h('div', { class: 'tot' }, h('div', { class: 'hl', 'data-k': 'sub' }, 'Subtotal ' + zar(F.sub[0], 2)), h('div', { class: 'hl', 'data-k': 'vat' }, 'VAT 15% ' + zar(F.vat[0], 2)), h('div', { class: 'hl big', 'data-k': 'total' }, 'Total ' + zar(F.total[0], 2))),
        h('div', { class: 'hl', 'data-k': 'bank' }, 'Bank: ' + F.bank[0]));
      var check = h('div'), inputs = {};
      function validate() {
        var sub = parseFloat(vals('sub')), vat = parseFloat(vals('vat')), tot = parseFloat(vals('total'));
        var okv = Math.abs(sub * 0.15 - vat) < 0.02, okt = Math.abs(sub + vat - tot) < 0.02; check.innerHTML = '';
        check.appendChild(PV.banner(okv ? 'ok' : 'warn', okv ? 'VAT equals 15% of subtotal.' : 'VAT is ' + zar(vat, 2) + ' but 15% of the subtotal is ' + zar(sub * 0.15, 2) + '.'));
        check.appendChild(PV.banner(okt ? 'ok' : 'warn', okt ? 'Subtotal plus VAT equals the total.' : 'Subtotal plus VAT is ' + zar(sub + vat, 2) + ', not ' + zar(tot, 2) + '.'));
        return okv && okt;
      }
      var labels = { supplier: 'Supplier', inv: 'Invoice number', date: 'Invoice date', sub: 'Subtotal (ex VAT)', vat: 'VAT', total: 'Total', bank: 'Bank account' };
      var fields = h('div', { class: 'ai-fields' });
      Object.keys(labels).forEach(function (k) {
        var inp = h('input', { value: F[k][0], 'aria-label': labels[k], oninput: function () { edit[k] = inp.value; validate(); } }); inputs[k] = inp;
        fields.appendChild(h('label', { class: 'ai-f', onmouseenter: function () { mark(k); }, onfocusin: function () { mark(k); } }, h('span', null, labels[k], confBar(F[k][1])), inp));
      });
      function mark(k) { [].forEach.call(paper.querySelectorAll('.hl'), function (e) { e.classList.toggle('on', e.getAttribute('data-k') === k); }); }
      function decide(status, msg, kindT) { d.status = status; activity.unshift({ id: activity.length + 1, t: 'Now', who: 'Person', act: msg + ' ' + d.id, detail: 'Reviewed by Finance (demo user)' }); cx.toast(msg + ' ' + d.id, kindT); var next = docs.filter(function (x) { return x.status === 'Needs review'; })[0]; if (next) { S.doc = next.id; cx.go('review'); } else cx.go('queue'); }
      var low = Object.keys(F).filter(function (k) { return F[k][1] < 70; });
      var ack = h('input', { type: 'checkbox', 'aria-label': 'I have checked the low-confidence fields' });
      var approve = PV.btn('Approve and post', { kind: 'pri', icon: 'check', on: function () { if (!validate()) { cx.toast('Fix the highlighted checks before approving.', 'err'); return; } if (low.length && !ack.checked) { cx.toast('Confirm the low-confidence fields first.', 'err'); return; } decide('Approved', 'Approved', 'ok'); } });
      validate();
      return h('div', { class: 'pv-grid pv-g12 ai-rv' },
        PV.card(d.id + ' \u00b7 ' + d.type, paper, PV.chip(d.status, kind[d.status])),
        h('div', { class: 'pv-grid' }, PV.card('Extracted fields', h('div', null, fields, h('p', { class: 'ai-note' }, 'Hover a field to see where it was read. Edit anything the AI got wrong.')), confBar(d.conf)),
          PV.card('Checks', h('div', { class: 'pv-grid' }, check, low.length ? h('label', { class: 'ai-ack' }, ack, ' I have checked ' + low.map(function (k) { return labels[k].toLowerCase(); }).join(', ') + ' (below 70%).') : null)),
          h('div', { class: 'pv-row' }, approve, PV.btn('Send back for correction', { on: function () { decide('Correction', 'Sent back', 'ok'); } }), PV.btn('Reject', { kind: 'dng', on: function () { decide('Rejected', 'Rejected', 'err'); } }))));
    },
    flows: function (cx) {
      var wrap = h('div'), nodes = [
        { id: 'in', icon: 'inbox', t: 'Intake', s: 'Email, upload, API', d: 'Documents arrive from the shared mailbox, mobile uploads or an API. Each gets a reference and a copy is stored unchanged.' },
        { id: 'ex', icon: 'search', t: 'Extract', s: 'Read fields', d: 'Fields are read with a confidence score. Anything the model is unsure about is marked for a person.' },
        { id: 'va', icon: 'check', t: 'Validate', s: 'Rules and duplicates', d: 'VAT arithmetic, duplicate invoice numbers, supplier match and bank detail changes are checked by fixed rules.' },
        { id: 'ro', icon: 'flow', t: 'Route', s: 'By amount', d: '' },
        { id: 'ap', icon: 'user', t: 'Approve', s: 'A person decides', d: 'Approvers see the document, the extracted values and every check. Nothing is posted without an approval step.' },
        { id: 'po', icon: 'download', t: 'Post', s: 'To accounts', d: 'Approved documents are exported to the accounting system with a full audit entry.' }
      ];
      var thr = h('input', { type: 'number', min: 1000, step: 1000, value: S.thr, 'aria-label': 'Amount threshold in rand', oninput: function () { S.thr = Math.max(0, +thr.value || 0); draw(); } });
      function draw() {
        wrap.innerHTML = ''; var row = h('div', { class: 'ai-flow' });
        nodes.forEach(function (n, i) {
          var desc = n.id === 'ro' ? 'Amounts under ' + zar(S.thr) + ' go to the team lead. Amounts of ' + zar(S.thr) + ' and above go to Finance. Contracts always go to Finance.' : n.d;
          row.appendChild(h('button', { type: 'button', class: 'ai-node', onclick: function () { cx.openPanel(n.t, h('div', { class: 'pv-grid' }, h('p', null, desc), PV.kv([['Step', (i + 1) + ' of ' + nodes.length], ['Human control', n.id === 'ap' || n.id === 'ro' ? 'Yes' : 'Visible in audit trail']]))); } }, PV.icon(n.icon, 20), h('b', null, n.t), h('span', null, n.id === 'ro' ? 'Under ' + zar(S.thr) + ': team lead' : n.s)));
          if (i < nodes.length - 1) row.appendChild(h('span', { class: 'ai-arrow', 'aria-hidden': 'true' }, '\u2192'));
        });
        wrap.appendChild(row);
      }
      draw();
      return h('div', { class: 'pv-grid' }, PV.card('Supplier invoice workflow', wrap, PV.chip('Published', 'ok')),
        PV.card('Approval rule', h('div', { class: 'pv-form' }, h('label', null, 'Send to Finance when the amount is at least (R)', thr), h('p', { class: 'ai-note' }, 'The workflow above updates as you change the threshold. Click any step to see what it does.'))));
    },
    exceptions: function (cx) {
      var list = h('div', { class: 'pv-grid' });
      var open = exceptions.filter(function (e) { return e.open; });
      if (!open.length) return PV.card('Exceptions', PV.empty('No open exceptions', 'Every document the AI could not decide has been resolved.'));
      open.forEach(function (e) {
        list.appendChild(h('div', { class: 'pv-card ai-ex' }, h('div', null, h('b', null, e.id + ' \u00b7 ' + e.doc), h('p', null, e.issue), h('small', null, 'Owner: ' + e.owner + ' \u00b7 open ' + e.age)), h('div', { class: 'pv-row' }, PV.chip(e.sev === 'err' ? 'High' : 'Medium', e.sev), PV.btn('Assign to me', { on: function () { e.owner = 'You (demo)'; cx.toast(e.id + ' assigned to you', 'ok'); cx.refresh(); } }), PV.btn('Resolve', { kind: 'pri', on: function () { e.open = false; activity.unshift({ id: 99, t: 'Now', who: 'Person', act: 'Resolved ' + e.id, detail: e.issue }); cx.toast(e.id + ' resolved', 'ok'); cx.refresh(); } }))));
      });
      return h('div', { class: 'pv-grid' }, PV.banner('info', open.length + ' exceptions need a person. The AI does not decide these.'), list);
    },
    activity: function () {
      return PV.card('AI activity and audit trail', PV.table([{ k: 't', label: 'When' }, { k: 'who', label: 'Actor', fmt: function (v) { return PV.chip(v, v === 'AI' ? 'pa' : v === 'Person' ? 'ok' : ''); } }, { k: 'act', label: 'Action', align: 'wrap', fmt: function (v) { return h('span', { class: 'wrap' }, v); } }, { k: 'detail', label: 'Detail' }], activity, { placeholder: 'Search activity', filters: [{ k: 'who', label: 'Actor', options: ['AI', 'Person', 'System'] }] }));
    }
  };
  PV.mount(document.getElementById('pv-root'), {
    brand: 'Mapengo Flow', mark: 'F', edition: 'Automation', layout: 'top', theme: 'dark', accent: '#7b9cff', ink: '#0b1020', env: 'Demonstration data',
    user: { name: 'Nomsa Dlamini', role: 'Finance reviewer' }, searchHint: 'Search documents',
    nav: [{ id: 'queue', label: 'Documents', title: 'Document queue', icon: 'inbox' }, { id: 'review', label: 'Review', title: 'Review', icon: 'eye' }, { id: 'flows', label: 'Workflows', icon: 'flow' }, { id: 'exceptions', label: 'Exceptions', icon: 'alert', badge: '3' }, { id: 'activity', label: 'Activity', title: 'AI activity', icon: 'clock' }],
    views: views
  });
})();
