/* Mapengo Operations: industrial, mining and supply chain preview. Synthetic demonstration data only. */
(function () {
  var h = PV.h, zar = PV.zar;
  var sites = [
    { id: 'SITE-01', name: 'Rustenburg Concentrator', prov: 'North West', type: 'Processing plant', avail: 94.2, open: 14, crit: 1, shift: 'Day shift, 06:00 to 18:00' },
    { id: 'SITE-02', name: 'Middelburg Opencast', prov: 'Mpumalanga', type: 'Coal mine', avail: 88.7, open: 22, crit: 3, shift: 'Day shift, 06:00 to 18:00' },
    { id: 'SITE-03', name: 'Kimberley Distribution Centre', prov: 'Northern Cape', type: 'Warehouse', avail: 97.1, open: 6, crit: 0, shift: 'Single shift, 07:00 to 16:00' },
    { id: 'SITE-04', name: 'Richards Bay Terminal Yard', prov: 'KwaZulu-Natal', type: 'Logistics yard', avail: 91.5, open: 11, crit: 1, shift: 'Day shift, 06:00 to 18:00' }
  ];
  var assets = [
    { id: 'AST-1042', name: 'Primary crusher C-01', site: 'Rustenburg Concentrator', cls: 'Crushing', cond: 'Fair', hours: 41820, next: '2026-02-12', crit: 'A' },
    { id: 'AST-1057', name: 'Conveyor belt CV-14', site: 'Rustenburg Concentrator', cls: 'Conveying', cond: 'Poor', hours: 36410, next: '2026-02-06', crit: 'A' },
    { id: 'AST-2210', name: 'Haul truck HT-207', site: 'Middelburg Opencast', cls: 'Mobile plant', cond: 'Fair', hours: 28940, next: '2026-02-09', crit: 'A' },
    { id: 'AST-2231', name: 'Dewatering pump P-33', site: 'Middelburg Opencast', cls: 'Pumping', cond: 'Good', hours: 12380, next: '2026-03-01', crit: 'B' },
    { id: 'AST-3015', name: 'Forklift FL-06', site: 'Kimberley Distribution Centre', cls: 'Materials handling', cond: 'Good', hours: 7210, next: '2026-02-20', crit: 'C' },
    { id: 'AST-4008', name: 'Reach stacker RS-02', site: 'Richards Bay Terminal Yard', cls: 'Materials handling', cond: 'Fair', hours: 19650, next: '2026-02-14', crit: 'B' }
  ];
  var hist = {
    'AST-1042': [{ t: '2026-01-14', title: 'Liner replacement', text: 'Jaw liners replaced, 18 h downtime', kind: 'ok' }, { t: '2025-11-02', title: 'Bearing temperature alert', text: 'Cleared after lubrication', kind: 'warn' }, { t: '2025-08-19', title: 'Planned 2000 h service', text: 'Completed on schedule', kind: 'ok' }],
    'AST-1057': [{ t: '2026-01-29', title: 'Belt tracking fault', text: 'Realigned, recurring', kind: 'err' }, { t: '2026-01-05', title: 'Idler replacement', text: '6 idlers replaced', kind: 'ok' }, { t: '2025-10-11', title: 'Splice repair', text: 'Vulcanised splice', kind: 'warn' }],
    'AST-2210': [{ t: '2026-01-22', title: 'Tyre change', text: 'Front axle, both tyres', kind: 'ok' }, { t: '2025-12-04', title: 'Hydraulic hose replaced', text: 'Tipping circuit', kind: 'warn' }],
    'AST-2231': [{ t: '2025-12-12', title: 'Impeller inspection', text: 'No wear found', kind: 'ok' }],
    'AST-3015': [{ t: '2026-01-10', title: 'Statutory inspection', text: 'Passed', kind: 'ok' }],
    'AST-4008': [{ t: '2026-01-18', title: 'Spreader fault', text: 'Sensor replaced', kind: 'warn' }, { t: '2025-11-27', title: 'Brake service', text: 'Pads replaced', kind: 'ok' }]
  };
  var wos = [
    { id: 'WO-7731', asset: 'AST-1057', title: 'Realign belt tracking, CV-14', pri: 'Urgent', status: 'In progress', who: 'Maintenance crew B', due: '2026-02-04', hrs: 6 },
    { id: 'WO-7730', asset: 'AST-2210', title: 'Replace tipping hose, HT-207', pri: 'High', status: 'Open', who: 'Mobile workshop', due: '2026-02-05', hrs: 4 },
    { id: 'WO-7728', asset: 'AST-1042', title: 'Check crusher bearing temperature trend', pri: 'Medium', status: 'Open', who: 'Maintenance crew A', due: '2026-02-07', hrs: 3 },
    { id: 'WO-7724', asset: 'AST-4008', title: 'Calibrate spreader sensor', pri: 'Medium', status: 'Waiting for parts', who: 'Terminal workshop', due: '2026-02-08', hrs: 2 },
    { id: 'WO-7719', asset: 'AST-3015', title: 'Replace forks, FL-06', pri: 'Low', status: 'Completed', who: 'Warehouse technician', due: '2026-01-30', hrs: 5 }
  ];
  var pm = [
    { id: 'PM-210', asset: 'AST-1057', task: 'Belt and idler inspection', every: 'Every 2 weeks', due: '2026-02-06', status: 'Due soon' },
    { id: 'PM-188', asset: 'AST-2210', task: '500 h service', every: 'Every 500 h', due: '2026-02-09', status: 'Scheduled' },
    { id: 'PM-175', asset: 'AST-1042', task: 'Lubrication round', every: 'Monthly', due: '2026-02-12', status: 'Scheduled' },
    { id: 'PM-163', asset: 'AST-4008', task: 'Brake and hydraulic check', every: 'Every 250 h', due: '2026-02-14', status: 'Scheduled' },
    { id: 'PM-120', asset: 'AST-2231', task: 'Impeller and seal inspection', every: 'Quarterly', due: '2026-01-31', status: 'Overdue' }
  ];
  var inv = [
    { id: 'PRT-3301', name: 'Conveyor idler roller, 152 mm', bin: 'W1-A-07', site: 'Rustenburg Concentrator', on: 9, min: 12, cost: 1850 },
    { id: 'PRT-3322', name: 'Hydraulic hose 1/2 in, 3 m', bin: 'W1-C-02', site: 'Middelburg Opencast', on: 4, min: 6, cost: 940 },
    { id: 'PRT-3340', name: 'Crusher jaw liner set', bin: 'Yard 2', site: 'Rustenburg Concentrator', on: 1, min: 1, cost: 148000 },
    { id: 'PRT-3377', name: 'Truck tyre 27.00R49', bin: 'Yard 1', site: 'Middelburg Opencast', on: 3, min: 2, cost: 186500 },
    { id: 'PRT-3402', name: 'Safety harness, full body', bin: 'W2-B-11', site: 'Kimberley Distribution Centre', on: 24, min: 10, cost: 1120 }
  ];
  var sup = [
    { id: 'SUP-301', name: 'Witwatersrand Conveyor Supplies', cat: 'Conveying', lead: '5 days', otif: 'On time', open: 2 },
    { id: 'SUP-305', name: 'Lowveld Hydraulics', cat: 'Hydraulics', lead: '3 days', otif: 'On time', open: 1 },
    { id: 'SUP-312', name: 'Cape Tyre and Rubber', cat: 'Tyres', lead: '21 days', otif: 'Late twice this quarter', open: 1 },
    { id: 'SUP-318', name: 'Free State Crushing Parts', cat: 'Crushing', lead: '14 days', otif: 'On time', open: 0 }
  ];
  var fleet = [
    { id: 'TRK-118', reg: 'Demo vehicle 118', route: 'Kimberley to Upington', driver: 'Driver 14', state: 'On route', eta: '14:40', load: '28 t, mixed stock' },
    { id: 'TRK-121', reg: 'Demo vehicle 121', route: 'Richards Bay to Middelburg', driver: 'Driver 09', state: 'Delayed', eta: '16:25', load: '32 t, coal sampling kit' },
    { id: 'TRK-124', reg: 'Demo vehicle 124', route: 'Rustenburg depot', driver: 'Driver 21', state: 'Loading', eta: '09:30', load: '18 t, spares' },
    { id: 'TRK-130', reg: 'Demo vehicle 130', route: 'Kimberley depot', driver: 'Unassigned', state: 'In workshop', eta: '', load: '' }
  ];
  var alerts = [
    { id: 'AL-901', sev: 'Critical', msg: 'CV-14 belt misalignment trip, third in 7 days', site: 'Rustenburg Concentrator', time: '07:42', ack: false },
    { id: 'AL-899', sev: 'Warning', msg: 'Truck TRK-121 delayed at weighbridge queue', site: 'Richards Bay Terminal Yard', time: '08:15', ack: false },
    { id: 'AL-896', sev: 'Warning', msg: 'Part PRT-3322 below minimum stock', site: 'Middelburg Opencast', time: 'Yesterday', ack: false },
    { id: 'AL-890', sev: 'Notice', msg: 'PM-120 pump inspection overdue by 3 days', site: 'Middelburg Opencast', time: 'Yesterday', ack: true }
  ];
  var K = { Poor: 'err', Fair: 'warn', Good: 'ok', Urgent: 'err', High: 'warn', Medium: '', Low: '', Open: 'pa', 'In progress': 'warn', 'Waiting for parts': 'warn', Completed: 'ok', Overdue: 'err', 'Due soon': 'warn', Scheduled: '', 'On route': 'ok', Delayed: 'err', Loading: 'pa', 'In workshop': 'warn', Critical: 'err', Warning: 'warn', Notice: '' };
  function addDays(d, n) { var x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); }
  function ch(v) { return PV.chip(v, K[v] || ''); }
  function asset(id) { return assets.filter(function (a) { return a.id === id; })[0]; }
  var views = {
    sites: function (cx) {
      var crit = alerts.filter(function (a) { return !a.ack && a.sev === 'Critical'; }).length;
      var grid = h('div', { class: 'pv-grid pv-g2' });
      sites.forEach(function (s) {
        var bar = h('div', { class: 'in-bar' }, h('i', { style: 'width:' + s.avail + '%' }));
        grid.appendChild(h('button', { type: 'button', class: 'in-site', onclick: function () { cx.state.site = s.name; cx.go('assets'); } },
          h('div', { class: 'in-sh' }, h('b', null, s.name), s.crit ? PV.chip(s.crit + ' critical', 'err') : PV.chip('No critical', 'ok')),
          h('small', null, s.id + ' \u00b7 ' + s.type + ' \u00b7 ' + s.prov), bar,
          h('div', { class: 'in-sm' }, h('span', null, 'Plant availability ', h('b', null, s.avail.toFixed(1) + '%')), h('span', null, 'Open work orders ', h('b', null, String(s.open)))),
          h('small', null, s.shift)));
      });
      return h('div', { class: 'pv-grid' },
        crit ? PV.banner('err', crit + ' unacknowledged critical alert. Open Alerts to acknowledge it.') : PV.banner('ok', 'All critical alerts acknowledged.'),
        h('div', { class: 'pv-grid pv-g4 k' }, PV.kpi('Sites reporting', '4 of 4', 'Last sync 09:05'), PV.kpi('Open work orders', String(sites.reduce(function (n, x) { return n + x.open; }, 0)), 'Across all sites'), PV.kpi('Overdue PM tasks', String(pm.filter(function (p) { return p.status === 'Overdue'; }).length), 'Needs scheduling', 'warn'), PV.kpi('Parts below minimum', String(inv.filter(function (p) { return p.on < p.min; }).length), 'Reorder suggested', 'warn')),
        PV.card('Sites. Select one to see its assets.', grid));
    },
    assets: function (cx) {
      var rows = assets.filter(function (a) { return !cx.state.site || a.site === cx.state.site; });
      var t = PV.table([
        { k: 'id', label: 'Asset' }, { k: 'name', label: 'Description', fmt: function (v) { return h('b', null, v); } }, { k: 'site', label: 'Site' }, { k: 'cls', label: 'Class' },
        { k: 'cond', label: 'Condition', fmt: ch }, { k: 'crit', label: 'Criticality', align: 'r' }, { k: 'hours', label: 'Run hours', align: 'r', fmt: PV.num }, { k: 'next', label: 'Next PM' }
      ], rows, { placeholder: 'Search assets', filters: [{ k: 'cond', label: 'Condition', options: ['Good', 'Fair', 'Poor'] }, { k: 'cls', label: 'Class', options: ['Crushing', 'Conveying', 'Mobile plant', 'Pumping', 'Materials handling'] }],
        actions: cx.state.site ? [PV.btn('Show all sites', { on: function () { cx.state.site = null; cx.refresh(); } })] : null,
        onRow: function (a) {
          var node = h('div', { class: 'pv-grid' }, PV.kv([['Asset', a.id], ['Site', a.site], ['Class', a.cls], ['Condition', ch(a.cond)], ['Run hours', PV.num(a.hours)], ['Next planned maintenance', a.next]]), h('h3', { class: 'in-h3' }, 'Maintenance history'), PV.timeline((hist[a.id] || []).map(function (x) { return { t: x.t, title: x.title, text: x.text, kind: x.kind }; })));
          cx.openPanel(a.name, node, [PV.btn('Raise work order', { kind: 'pri', icon: 'plus', on: function () { var n = 7732 + wos.length - 5; wos.unshift({ id: 'WO-' + n, asset: a.id, title: 'Inspection requested for ' + a.name, pri: 'Medium', status: 'Open', who: 'Unassigned', due: '2026-02-10', hrs: 2 }); cx.closePanel(); cx.toast('Work order WO-' + n + ' raised for ' + a.id); } })]);
        } });
      return h('div', { class: 'pv-grid' }, cx.state.site ? PV.banner('info', 'Filtered to ' + cx.state.site + '.') : null, PV.card('Asset register', t));
    },
    wo: function (cx) {
      var t = PV.table([
        { k: 'id', label: 'Work order' }, { k: 'title', label: 'Task', fmt: function (v) { return h('b', null, v); } }, { k: 'asset', label: 'Asset' }, { k: 'pri', label: 'Priority', fmt: ch }, { k: 'status', label: 'Status', fmt: ch }, { k: 'who', label: 'Assigned to' }, { k: 'due', label: 'Due' }
      ], wos, { placeholder: 'Search work orders', filters: [{ k: 'status', label: 'Status', options: ['Open', 'In progress', 'Waiting for parts', 'Completed'] }, { k: 'pri', label: 'Priority', options: ['Urgent', 'High', 'Medium', 'Low'] }],
        onRow: function (w) {
          var a = asset(w.asset), next = { Open: 'In progress', 'In progress': 'Completed', 'Waiting for parts': 'In progress' }[w.status];
          cx.openPanel(w.id, h('div', { class: 'pv-grid' }, h('b', null, w.title), PV.kv([['Asset', a ? a.name : w.asset], ['Priority', ch(w.pri)], ['Status', ch(w.status)], ['Assigned to', w.who], ['Estimated hours', String(w.hrs)], ['Due', w.due]])),
            next ? [PV.btn(next === 'Completed' ? 'Complete work order' : 'Start work', { kind: 'pri', on: function () { w.status = next; cx.closePanel(); cx.refresh(); cx.toast(w.id + ' is now ' + next.toLowerCase()); } })] : [PV.chip('Closed', 'ok')]);
        } });
      return PV.card('Work orders', t);
    },
    pm: function (cx) {
      var list = h('div', { class: 'pv-grid' });
      pm.slice().sort(function (a, b) { return a.due < b.due ? -1 : 1; }).forEach(function (p) {
        var a = asset(p.asset);
        list.appendChild(h('div', { class: 'in-pm' }, h('div', null, h('b', null, p.task), h('small', null, p.id + ' \u00b7 ' + (a ? a.name : p.asset) + ' \u00b7 ' + p.every)), h('span', { class: 'in-due' }, 'Due ', h('b', null, p.due)), ch(p.status),
          h('div', { class: 'pv-row' }, PV.btn('Complete', { on: function () { var d = addDays(p.due, { 'Every 2 weeks': 14, Monthly: 30, Quarterly: 90 }[p.every] || 60); p.due = d; p.status = 'Scheduled'; cx.refresh(); cx.toast(p.id + ' completed. Next due ' + d); } }), PV.btn('Defer 7 days', { on: function () { p.due = addDays(p.due, 7); p.status = 'Scheduled'; cx.refresh(); cx.toast(p.id + ' deferred. New due date ' + p.due, 'warn'); } }))));
      });
      return h('div', { class: 'pv-grid' }, PV.banner('warn', 'Preventive tasks come from run hours and calendar rules. Completing a task schedules the next one.'), PV.card('Preventive maintenance schedule', list));
    },
    stores: function (cx) {
      var t = PV.table([
        { k: 'id', label: 'Part' }, { k: 'name', label: 'Description', fmt: function (v) { return h('b', null, v); } }, { k: 'site', label: 'Site' }, { k: 'bin', label: 'Location' }, { k: 'on', label: 'On hand', align: 'r' }, { k: 'min', label: 'Minimum', align: 'r' }, { k: 'cost', label: 'Unit cost', align: 'r', fmt: function (v) { return zar(v); } },
        { k: 'x', label: 'Status', sort: false, fmt: function (v, r) { return r.on < r.min ? PV.chip('Reorder', 'warn') : PV.chip('In stock', 'ok'); } }
      ], inv, { placeholder: 'Search parts and bins', onRow: function (p) {
        cx.openPanel(p.name, h('div', { class: 'pv-grid' }, PV.kv([['Part', p.id], ['Location', p.bin], ['Site', p.site], ['On hand', String(p.on)], ['Minimum', String(p.min)], ['Stock value', zar(p.on * p.cost)]]), p.on < p.min ? PV.banner('warn', 'Below minimum. Raise a requisition to restock.') : null),
          [PV.btn('Issue 1 to work order', { kind: 'pri', disabled: p.on < 1, on: function () { p.on -= 1; cx.closePanel(); cx.refresh(); cx.toast('Issued 1 \u00d7 ' + p.name + (p.on < p.min ? '. Now below minimum.' : '')); } }), PV.btn('Raise requisition', { on: function () { cx.closePanel(); cx.toast('Requisition raised for ' + p.name); } })]);
      } });
      return PV.card('Warehouse and stores', t);
    },
    buy: function (cx) {
      var t = PV.table([{ k: 'id', label: 'Supplier' }, { k: 'name', label: 'Name', fmt: function (v) { return h('b', null, v); } }, { k: 'cat', label: 'Category' }, { k: 'lead', label: 'Lead time' }, { k: 'otif', label: 'Delivery record', fmt: function (v) { return PV.chip(v, v === 'On time' ? 'ok' : 'warn'); } }, { k: 'open', label: 'Open orders', align: 'r' }], sup, { placeholder: 'Search suppliers', onRow: function (s) { cx.openPanel(s.name, PV.kv([['Supplier', s.id], ['Category', s.cat], ['Lead time', s.lead], ['Delivery record', s.otif], ['Open orders', String(s.open)]]), [PV.btn('Request quotation', { kind: 'pri', on: function () { cx.closePanel(); cx.toast('Quotation request prepared for ' + s.name); } })]); } });
      return PV.card('Suppliers and procurement', t);
    },
    fleet: function (cx) {
      var t = PV.table([{ k: 'id', label: 'Unit' }, { k: 'route', label: 'Route / location' }, { k: 'driver', label: 'Driver' }, { k: 'state', label: 'Status', fmt: ch }, { k: 'eta', label: 'ETA' }, { k: 'load', label: 'Load' }], fleet, { placeholder: 'Search fleet', filters: [{ k: 'state', label: 'Status', options: ['On route', 'Delayed', 'Loading', 'In workshop'] }], onRow: function (f) { cx.openPanel(f.id, h('div', { class: 'pv-grid' }, PV.kv([['Vehicle', f.reg], ['Route', f.route || 'None'], ['Driver', f.driver], ['Status', ch(f.state)], ['ETA', f.eta || 'None'], ['Load', f.load || 'None']]), f.state === 'Delayed' ? PV.banner('warn', 'Weighbridge queue at the terminal. Notify the receiving site.') : null), f.state === 'Delayed' ? [PV.btn('Notify receiving site', { kind: 'pri', on: function () { cx.closePanel(); cx.toast('Receiving site notified of the new ETA'); } })] : null); } });
      return PV.card('Fleet and logistics', t);
    },
    alerts: function (cx) {
      var list = h('div', { class: 'pv-grid' });
      alerts.forEach(function (a) {
        list.appendChild(h('div', { class: 'in-al ' + (a.ack ? 'ack' : '') }, ch(a.sev), h('div', null, h('b', null, a.msg), h('small', null, a.id + ' \u00b7 ' + a.site + ' \u00b7 ' + a.time)),
          a.ack ? PV.chip('Acknowledged', 'ok') : PV.btn('Acknowledge', { on: function () { a.ack = true; cx.refresh(); cx.toast(a.id + ' acknowledged'); } })));
      });
      return PV.card('Alerts and exceptions', list);
    }
  };
  PV.mount(document.getElementById('pv-root'), {
    brand: 'Mapengo Operations', mark: 'O', accent: '#e0a030', ink: '#1a1200', theme: 'dark', layout: 'side', env: 'Demonstration data',
    user: { name: 'Thabo Mokoena', role: 'Operations manager' }, searchHint: 'Search assets, parts', notice: '1 critical alert needs acknowledgement.',
    foot: 'Synthetic data. Sites and names are fictional.',
    onSearch: function (q, cx) { cx.state.site = null; cx.go('assets'); },
    nav: [
      { group: 'Operations' }, { id: 'sites', label: 'Sites', icon: 'factory', title: 'Sites overview' }, { id: 'alerts', label: 'Alerts', icon: 'bell', badge: '3' },
      { group: 'Maintenance' }, { id: 'assets', label: 'Assets', icon: 'box', title: 'Asset register' }, { id: 'wo', label: 'Work orders', icon: 'wrench' }, { id: 'pm', label: 'Preventive maintenance', icon: 'calendar' },
      { group: 'Supply chain' }, { id: 'stores', label: 'Warehouse', icon: 'box' }, { id: 'buy', label: 'Procurement', icon: 'users' }, { id: 'fleet', label: 'Fleet', icon: 'truck' }
    ], views: views
  });
})();
