(function () {
  var h = PV.h, zar = PV.zar;
  var reqs = [
    { id: 'REQ-0412', dept: 'Operations', item: 'Safety boots and hi-vis, 40 sets', by: 'S. Naidoo', amount: 18400, status: 'Awaiting approval', date: '2026-02-03', supplier: 'Protea Workwear' },
    { id: 'REQ-0411', dept: 'Facilities', item: 'Generator service, 2 units', by: 'P. Khumalo', amount: 42600, status: 'Awaiting approval', date: '2026-02-03', supplier: 'Bluegum Power Services' },
    { id: 'REQ-0410', dept: 'Finance', item: 'Printer toner and paper', by: 'L. Botha', amount: 2150, status: 'Approved', date: '2026-02-02', supplier: 'Office Depot Direct' },
    { id: 'REQ-0409', dept: 'Operations', item: 'Pump spares, P-7', by: 'S. Naidoo', amount: 9850, status: 'Ordered', date: '2026-02-01', supplier: 'Karoo Hydraulics' },
    { id: 'REQ-0408', dept: 'HR', item: 'Training room hire', by: 'A. Mahlangu', amount: 6400, status: 'Approved', date: '2026-01-30', supplier: 'Midrand Venues' }
  ];
  var pos = [
    { id: 'PO-8812', supplier: 'Karoo Hydraulics', req: 'REQ-0409', amount: 9850, expected: '2026-02-07', status: 'Sent' },
    { id: 'PO-8811', supplier: 'Highveld Fasteners', req: 'REQ-0402', amount: 31200, expected: '2026-02-05', status: 'Part received' },
    { id: 'PO-8809', supplier: 'Protea Workwear', req: 'REQ-0398', amount: 14400, expected: '2026-02-02', status: 'Received' }
  ];
  var stock = [
    { id: 'STK-1001', sku: 'FAS-M12-100', name: 'Bolts M12 \u00d7 100 (box)', loc: 'Bin A-04', on: 42, min: 30, max: 120, cost: 285 },
    { id: 'STK-1002', sku: 'PPE-GLV-L', name: 'Work gloves, L (pair)', loc: 'Bin B-11', on: 18, min: 60, max: 240, cost: 38 },
    { id: 'STK-1003', sku: 'LUB-GR-15', name: 'Grease, 15 kg drum', loc: 'Bin C-02', on: 6, min: 4, max: 12, cost: 1290 },
    { id: 'STK-1004', sku: 'ELC-CBL-50', name: 'Cable 4 mm, 50 m roll', loc: 'Bin C-09', on: 3, min: 5, max: 15, cost: 1720 },
    { id: 'STK-1005', sku: 'PKG-CTN-L', name: 'Cartons, large (bundle)', loc: 'Bay D', on: 85, min: 40, max: 150, cost: 410 }
  ];
  var moves = [{ t: 'Today 09:20', title: 'Issued 12 \u00d7 Work gloves', text: 'To Operations, job card JC-5521', kind: '' }, { t: 'Today 08:05', title: 'Received 20 \u00d7 Bolts M12', text: 'Against PO-8811 (part received)', kind: 'ok' }, { t: 'Yesterday', title: 'Stock count adjusted', text: 'Cable 4 mm: -1 roll', kind: 'warn' }];
  var sup = [
    { id: 'SUP-021', name: 'Karoo Hydraulics', cat: 'Hydraulics', terms: '30 days', tax: 'VAT registered', rating: 'Preferred', spend: 118400 },
    { id: 'SUP-014', name: 'Highveld Fasteners', cat: 'Fasteners', terms: '30 days', tax: 'VAT registered', rating: 'Preferred', spend: 204900 },
    { id: 'SUP-033', name: 'Protea Workwear', cat: 'PPE', terms: '14 days', tax: 'VAT registered', rating: 'Approved', spend: 76200 },
    { id: 'SUP-040', name: 'Bluegum Power Services', cat: 'Generators', terms: '30 days', tax: 'Tax clearance due', rating: 'On review', spend: 61000 }
  ];
  var budgets = [
    { id: 'Operations', limit: 900000, spent: 612000, appr: 25000, ceo: 100000 },
    { id: 'Facilities', limit: 400000, spent: 288000, appr: 25000, ceo: 100000 },
    { id: 'Finance', limit: 180000, spent: 71000, appr: 15000, ceo: 100000 },
    { id: 'HR', limit: 220000, spent: 96000, appr: 15000, ceo: 100000 }
  ];
  var K = { 'Awaiting approval': 'warn', Approved: 'ok', Ordered: 'pa', Rejected: 'err', Sent: 'pa', 'Part received': 'warn', Received: 'ok' };
  var S = {};
  function bud(n) { return budgets.filter(function (b) { return b.id === n; })[0]; }
  var views = {
    overview: function (cx) {
      var aw = reqs.filter(function (r) { return r.status === 'Awaiting approval'; }), low = stock.filter(function (s) { return s.on < s.min; });
      return h('div', { class: 'pv-grid' },
        h('div', { class: 'pv-grid pv-g4 k' }, PV.kpi('Awaiting your approval', aw.length, aw.length ? zar(aw.reduce(function (a, r) { return a + r.amount; }, 0)) + ' in total' : 'Nothing waiting', aw.length ? 'warn' : 'ok'), PV.kpi('Open purchase orders', pos.filter(function (p) { return p.status !== 'Received'; }).length, 'Expected this week'), PV.kpi('Below minimum stock', low.length, low.map(function (s) { return s.sku; }).join(', ') || 'None', low.length ? 'err' : 'ok'), PV.kpi('Budget used (year to date)', Math.round(budgets.reduce(function (a, b) { return a + b.spent; }, 0) / budgets.reduce(function (a, b) { return a + b.limit; }, 0) * 100) + '%', 'Across 4 departments')),
        h('div', { class: 'pv-grid pv-g21' }, PV.card('Needs your attention', aw.length ? PV.table([{ k: 'id', label: 'Request' }, { k: 'item', label: 'Item', align: 'wrap' }, { k: 'dept', label: 'Department' }, { k: 'amount', label: 'Amount', align: 'r', fmt: function (v) { return zar(v); } }], aw, { search: false, onRow: function (r) { S.req = r.id; cx.go('reqs'); } }) : PV.empty('All caught up', 'No requisitions are waiting for approval.')),
          PV.card('Budget used by department', PV.hbar(budgets.map(function (b) { return { l: b.id, v: Math.round(b.spent / b.limit * 100), c: b.spent / b.limit > .7 ? 'var(--warn)' : null }; }), { fmt: function (v) { return v + '%'; } }))));
    },
    reqs: function (cx) {
      function open(r) {
        var b = bud(r.dept), over = b.spent + r.amount > b.limit, needCeo = r.amount > b.ceo, needMgr = r.amount > b.appr;
        var note = needCeo ? 'Above R' + PV.num(b.ceo) + ': needs managing director approval.' : needMgr ? 'Above R' + PV.num(b.appr) + ': needs department head approval.' : 'Within the buyer\u2019s own limit.';
        var acts = r.status === 'Awaiting approval' ? [PV.btn('Approve', { kind: 'pri', icon: 'check', on: function () { if (over) { cx.toast('Blocked: this would exceed the ' + r.dept + ' budget.', 'err'); return; } r.status = 'Approved'; b.spent += r.amount; cx.toast(r.id + ' approved', 'ok'); cx.closePanel(); cx.refresh(); } }), PV.btn('Reject', { kind: 'dng', on: function () { r.status = 'Rejected'; cx.toast(r.id + ' rejected'); cx.closePanel(); cx.refresh(); } })] : r.status === 'Approved' ? [PV.btn('Create purchase order', { kind: 'pri', on: function () { r.status = 'Ordered'; pos.unshift({ id: 'PO-' + (8813 + pos.length), supplier: r.supplier, req: r.id, amount: r.amount, expected: '2026-02-10', status: 'Sent' }); cx.toast('Purchase order created', 'ok'); cx.closePanel(); cx.refresh(); } })] : null;
        cx.openPanel(r.id, h('div', { class: 'pv-grid' }, PV.kv([['Item', r.item], ['Requested by', r.by], ['Department', r.dept], ['Supplier', r.supplier], ['Amount (incl. VAT)', zar(r.amount)], ['Status', PV.chip(r.status, K[r.status])]]),
          PV.banner(over ? 'err' : 'info', note + (over ? ' Budget left: ' + zar(b.limit - b.spent) + '.' : ' Budget left after this: ' + zar(b.limit - b.spent - r.amount) + '.')),
          PV.timeline([{ t: r.date, title: 'Raised by ' + r.by, kind: 'pa' }, { t: r.date, title: 'Budget check', text: over ? 'Over budget' : 'Within budget', kind: over ? 'err' : 'ok' }])), acts);
      }
      var t = PV.table([{ k: 'id', label: 'Request' }, { k: 'item', label: 'Description', align: 'wrap', fmt: function (v) { return h('span', { class: 'wrap' }, v); } }, { k: 'dept', label: 'Department' }, { k: 'by', label: 'Requested by' }, { k: 'amount', label: 'Amount', align: 'r', fmt: function (v) { return zar(v); } }, { k: 'status', label: 'Status', fmt: function (v) { return PV.chip(v, K[v]); } }], reqs, { placeholder: 'Search requisitions', filters: [{ k: 'status', label: 'Status', options: ['Awaiting approval', 'Approved', 'Ordered', 'Rejected'] }, { k: 'dept', label: 'Department', options: ['Operations', 'Facilities', 'Finance', 'HR'] }], onRow: open });
      if (S.req) { var r = reqs.filter(function (x) { return x.id === S.req; })[0]; S.req = null; setTimeout(function () { open(r); }, 0); }
      return PV.card('Purchase requisitions', t);
    },
    pos: function (cx) {
      return PV.card('Purchase orders', PV.table([{ k: 'id', label: 'Order' }, { k: 'supplier', label: 'Supplier' }, { k: 'req', label: 'From request' }, { k: 'amount', label: 'Value', align: 'r', fmt: function (v) { return zar(v); } }, { k: 'expected', label: 'Expected' }, { k: 'status', label: 'Status', fmt: function (v) { return PV.chip(v, K[v]); } }, { k: 'x', label: '', sort: false, fmt: function (v, r) { return r.status === 'Received' ? '' : PV.btn('Receive goods', { on: function (e) { e.stopPropagation(); r.status = 'Received'; moves.unshift({ t: 'Now', title: 'Goods received against ' + r.id, text: r.supplier, kind: 'ok' }); cx.toast('Goods received against ' + r.id + '. Stock updated.', 'ok'); cx.refresh(); } }); } }], pos, { placeholder: 'Search orders' }));
    },
    stock: function (cx) {
      var t = PV.table([{ k: 'sku', label: 'SKU' }, { k: 'name', label: 'Item' }, { k: 'loc', label: 'Location' }, { k: 'on', label: 'On hand', align: 'r' }, { k: 'min', label: 'Min', align: 'r' }, { k: 'max', label: 'Max', align: 'r' }, { k: 'st', label: 'Level', sort: false, fmt: function (v, r) { return r.on < r.min ? PV.chip('Reorder', 'err') : r.on < r.min * 1.3 ? PV.chip('Low', 'warn') : PV.chip('OK', 'ok'); } }, { k: 'x', label: '', sort: false, fmt: function (v, r) { return PV.btn('Issue 1', { on: function (e) { e.stopPropagation(); if (r.on <= 0) { cx.toast('No stock to issue', 'err'); return; } r.on--; moves.unshift({ t: 'Now', title: 'Issued 1 \u00d7 ' + r.name, text: 'To Operations', kind: '' }); cx.refresh(); } }); } }], stock, { placeholder: 'Search stock', filters: [{ k: 'loc', label: 'Location', options: stock.map(function (s) { return s.loc; }) }] });
      return h('div', { class: 'pv-grid pv-g21' }, PV.card('Stock on hand', t), PV.card('Stock movements', PV.timeline(moves.slice(0, 6))));
    },
    suppliers: function (cx) {
      return PV.card('Supplier records', PV.table([{ k: 'id', label: 'Code' }, { k: 'name', label: 'Supplier' }, { k: 'cat', label: 'Category' }, { k: 'terms', label: 'Terms' }, { k: 'tax', label: 'Tax status', fmt: function (v) { return PV.chip(v, v === 'VAT registered' ? 'ok' : 'warn'); } }, { k: 'rating', label: 'Rating' }, { k: 'spend', label: 'Spend, 12 months', align: 'r', fmt: function (v) { return zar(v); } }], sup, { placeholder: 'Search suppliers', onRow: function (r) { cx.openPanel(r.name, h('div', { class: 'pv-grid' }, PV.kv([['Code', r.id], ['Category', r.cat], ['Payment terms', r.terms], ['Tax status', r.tax], ['Rating', r.rating], ['Spend, 12 months', zar(r.spend)]]), r.tax !== 'VAT registered' ? PV.banner('warn', 'Tax clearance is due. New orders need finance sign-off.') : PV.banner('ok', 'Documents are up to date.'))); } }));
    },
    budgets: function () {
      return PV.card('Departmental budgets and approval limits', PV.table([{ k: 'id', label: 'Department' }, { k: 'limit', label: 'Annual budget', align: 'r', fmt: function (v) { return zar(v); } }, { k: 'spent', label: 'Committed', align: 'r', fmt: function (v) { return zar(v); } }, { k: 'left', label: 'Remaining', align: 'r', sort: false, fmt: function (v, r) { return zar(r.limit - r.spent); } }, { k: 'appr', label: 'Head approves above', align: 'r', fmt: function (v) { return zar(v); } }, { k: 'ceo', label: 'MD approves above', align: 'r', fmt: function (v) { return zar(v); } }], budgets, { search: false }));
    }
  };
  PV.mount(document.getElementById('pv-root'), {
    brand: 'Mapengo ERP', mark: 'E', layout: 'side', theme: 'light', accent: '#a8620a', env: 'Demonstration data', foot: 'Synthetic data for demonstration',
    user: { name: 'Sipho Naidoo', role: 'Operations manager' }, searchHint: 'Search records',
    nav: [{ group: 'Operations' }, { id: 'overview', label: 'Overview', icon: 'home' }, { id: 'reqs', label: 'Requisitions', title: 'Requisitions', icon: 'doc', badge: '2' }, { id: 'pos', label: 'Purchase orders', icon: 'list' }, { id: 'stock', label: 'Inventory', icon: 'box' }, { group: 'Master data' }, { id: 'suppliers', label: 'Suppliers', icon: 'users' }, { group: 'Control' }, { id: 'budgets', label: 'Budgets and limits', title: 'Budgets', icon: 'card' }],
    views: views
  });
})();
