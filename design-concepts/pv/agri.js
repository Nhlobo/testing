/* Mapengo Field Operations: agriculture, energy and infrastructure preview. Synthetic readings only. */
(function () {
  var h = PV.h;
  var sites = [
    { id: 'A', code: 'SITE-A', name: 'Bethlehem Maize Farm', prov: 'Free State', kind: 'Dryland and pivot irrigation', state: 'Normal',
      metric: { name: 'Soil moisture, pivot 2', unit: '% volumetric', base: 27, amp: 5, trig: 20 },
      sensors: [['Soil moisture, pivot 1', '29.4 %', 'ok'], ['Soil moisture, pivot 2', '21.8 %', 'warn'], ['Soil moisture, pivot 3', '31.0 %', 'ok'], ['Pivot 2 pump pressure', '4.1 bar', 'ok'], ['Weather station rainfall, 24 h', '0 mm', 'ok']] },
    { id: 'B', code: 'SITE-B', name: 'Upington Table Grapes', prov: 'Northern Cape', kind: 'Borehole and solar', state: 'Attention',
      metric: { name: 'Borehole water level', unit: 'm below collar', base: 38, amp: 2.2, trig: 44, inv: true },
      sensors: [['Borehole BH-2 level', '41.6 m', 'warn'], ['Borehole pump current', '18.2 A', 'ok'], ['Solar array output', '212 kW', 'ok'], ['Battery state of charge', '64 %', 'ok'], ['Drip line pressure', '1.8 bar', 'ok']] },
    { id: 'C', code: 'SITE-C', name: 'Ugie Water Reticulation', prov: 'Eastern Cape', kind: 'Reservoir and pump station', state: 'Fault',
      metric: { name: 'Reservoir level', unit: '% full', base: 62, amp: 14, trig: 30 },
      sensors: [['Reservoir level', '38 %', 'warn'], ['Pump P-1 status', 'Tripped', 'err'], ['Pump P-2 status', 'Running', 'ok'], ['Outlet flow', '46 l/s', 'ok'], ['Mains supply', 'Interrupted 11 min', 'warn']] },
    { id: 'D', code: 'SITE-D', name: 'Tzaneen Packhouse', prov: 'Limpopo', kind: 'Cold chain and packing', state: 'Normal',
      metric: { name: 'Cold room 2 temperature', unit: '\u00b0C', base: 3.2, amp: .6, trig: 5 , inv: true },
      sensors: [['Cold room 1', '2.8 \u00b0C', 'ok'], ['Cold room 2', '3.4 \u00b0C', 'ok'], ['Generator fuel', '71 %', 'ok'], ['Grid supply', 'Available', 'ok'], ['Packline throughput', '9.2 t/h', 'ok']] }
  ];
  var assets = [
    { id: 'EQ-101', name: 'Centre pivot 2', site: 'Bethlehem Maize Farm', kind: 'Irrigation', state: 'Running', service: '2026-03-04' },
    { id: 'EQ-114', name: 'Weather station WS-1', site: 'Bethlehem Maize Farm', kind: 'Sensor', state: 'Running', service: '2026-06-01' },
    { id: 'EQ-208', name: 'Borehole pump BH-2', site: 'Upington Table Grapes', kind: 'Pumping', state: 'Running', service: '2026-02-18' },
    { id: 'EQ-215', name: 'Solar inverter INV-3', site: 'Upington Table Grapes', kind: 'Energy', state: 'Running', service: '2026-04-10' },
    { id: 'EQ-301', name: 'Pump P-1', site: 'Ugie Water Reticulation', kind: 'Pumping', state: 'Tripped', service: '2026-02-05' },
    { id: 'EQ-402', name: 'Standby generator 250 kVA', site: 'Tzaneen Packhouse', kind: 'Energy', state: 'Standby', service: '2026-02-26' }
  ];
  var maint = [
    { id: 'MT-61', eq: 'Pump P-1', site: 'Ugie Water Reticulation', task: 'Motor and starter inspection', due: '2026-02-05', status: 'Overdue' },
    { id: 'MT-58', eq: 'Borehole pump BH-2', site: 'Upington Table Grapes', task: 'Pump and rising main service', due: '2026-02-18', status: 'Scheduled' },
    { id: 'MT-55', eq: 'Standby generator', site: 'Tzaneen Packhouse', task: 'Load test and oil change', due: '2026-02-26', status: 'Scheduled' },
    { id: 'MT-52', eq: 'Centre pivot 2', site: 'Bethlehem Maize Farm', task: 'Gearbox oil and nozzle check', due: '2026-03-04', status: 'Scheduled' }
  ];
  var alerts = [
    { id: 'INC-204', sev: 'High', title: 'Pump P-1 tripped, reservoir falling', site: 'Ugie Water Reticulation', state: 'Open', t: '07:58' },
    { id: 'INC-203', sev: 'Medium', title: 'Soil moisture below irrigation trigger on pivot 2', site: 'Bethlehem Maize Farm', state: 'Open', t: '06:20' },
    { id: 'INC-201', sev: 'Low', title: 'Borehole level trending down over 14 days', site: 'Upington Table Grapes', state: 'Acknowledged', t: 'Yesterday' }
  ];
  var records = [
    { d: '2026-01-31', site: 'Upington Table Grapes', what: 'Solar energy generated', v: 1480, u: 'kWh' }, { d: '2026-01-31', site: 'Bethlehem Maize Farm', what: 'Water applied, pivot 1', v: 142, u: 'ML' },
    { d: '2026-01-30', site: 'Ugie Water Reticulation', what: 'Water supplied', v: 3.9, u: 'ML' }, { d: '2026-01-30', site: 'Tzaneen Packhouse', what: 'Fruit packed', v: 61.4, u: 't' }, { d: '2026-01-29', site: 'Upington Table Grapes', what: 'Borehole abstraction', v: 0.85, u: 'ML' }
  ];
  var K = { Normal: 'ok', Attention: 'warn', Fault: 'err', ok: 'ok', warn: 'warn', err: 'err', Running: 'ok', Standby: '', Tripped: 'err', High: 'err', Medium: 'warn', Low: '', Open: 'err', Acknowledged: 'warn', Resolved: 'ok', Overdue: 'err', Scheduled: '', Done: 'ok' };
  function ch(v, t) { return PV.chip(t || v, K[v] || ''); }
  var S = { site: 'A', range: 7, stage: 2 };
  function gen(n, m, seedStr) { var v = [], x = 7 + seedStr.length * 3; for (var i = 0; i < n; i++) { x = (x * 9301 + 49297) % 233280; var r = x / 233280 - .5; v.push(Math.round((m.base + Math.sin(i / n * 6.28 * (n > 40 ? 3 : 1)) * m.amp * .6 + r * m.amp * (m.inv ? .5 : 1) + (m.inv && m.unit.indexOf('below') > -1 ? i / n * m.amp : 0)) * 10) / 10); } return v; }
  var views = {
    sites: function (cx) {
      var g = h('div', { class: 'pv-grid pv-g2' });
      sites.forEach(function (s) { g.appendChild(h('button', { type: 'button', class: 'ag-site', onclick: function () { S.site = s.id; cx.go('detail'); } }, h('div', { class: 'ag-sh' }, h('b', null, s.name), ch(s.state)), h('small', null, s.code + ' \u00b7 ' + s.prov + ' \u00b7 ' + s.kind),
        h('ul', { class: 'ag-sl' }, s.sensors.slice(0, 3).map(function (x) { return h('li', null, h('i', { class: 'ag-d ' + x[2] }), h('span', null, x[0]), h('b', null, x[1])); })))); });
      var open = alerts.filter(function (a) { return a.state === 'Open'; }).length;
      return h('div', { class: 'pv-grid' }, open ? PV.banner('err', open + ' open incidents. Pump P-1 at Ugie needs attention first.') : PV.banner('ok', 'No open incidents.'),
        h('div', { class: 'pv-grid pv-g4 k' }, PV.kpi('Sites online', '4 of 4', 'Last reading 09:10'), PV.kpi('Sensors reporting', '62 of 64', '2 offline', 'warn'), PV.kpi('Open incidents', String(open), 'Select Incidents to act', open ? 'err' : 'ok'), PV.kpi('Maintenance overdue', String(maint.filter(function (m) { return m.status === 'Overdue'; }).length), 'Pump P-1', 'warn')),
        PV.card('Sites. Select one for detail.', g));
    },
    detail: function (cx) {
      var s = sites.filter(function (x) { return x.id === S.site; })[0], m = s.metric;
      var sel = h('select', { 'aria-label': 'Site', onchange: function () { S.site = sel.value; cx.refresh(); } }, sites.map(function (x) { return h('option', { value: x.id, selected: x.id === S.site }, x.name); }));
      var rg = h('div', { class: 'pv-tabs' }); [[1, '24 hours'], [7, '7 days'], [30, '30 days']].forEach(function (r) { rg.appendChild(h('button', { type: 'button', role: 'tab', 'aria-selected': S.range === r[0] ? 'true' : 'false', onclick: function () { S.range = r[0]; cx.refresh(); } }, r[1])); });
      var n = S.range === 1 ? 24 : S.range === 7 ? 28 : 30, x = [];
      for (var i = 0; i < n; i++) x.push(S.range === 1 ? i + ':00' : S.range === 7 ? 'D' + (Math.floor(i / 4) + 1) : String(i + 1));
      var v = gen(n, m, s.code + S.range);
      var chart = PV.line({ x: x, series: [{ name: m.name, c: '#3d6b2b', v: v }, { name: m.inv ? 'Upper limit' : 'Irrigation or alert trigger', c: '#b7791f', dash: true, v: v.map(function () { return m.trig; }) }], unit: m.unit, label: m.name + ' over the selected period', yfmt: function (q) { return Math.round(q * 10) / 10; } });
      var lo = Math.min.apply(null, v), hi = Math.max.apply(null, v);
      return h('div', { class: 'pv-grid' }, h('div', { class: 'pv-row' }, h('label', null, 'Site '), sel),
        h('div', { class: 'pv-grid pv-g21' }, PV.card(m.name + ' (' + m.unit + ')', h('div', { class: 'pv-grid' }, rg, chart, h('p', { class: 'sec-note' }, 'Range ' + lo + ' to ' + hi + ' ' + m.unit + '. Synthetic readings generated for this demonstration.'))),
          PV.card('Current readings', h('ul', { class: 'ag-sl full' }, s.sensors.map(function (q) { return h('li', null, h('i', { class: 'ag-d ' + q[2] }), h('span', null, q[0]), h('b', null, q[1])); })))));
    },
    energy: function (cx) {
      var hrs = [0, 2, 4, 6, 8, 10, 12][S.stage], load = 85, fuel = Math.round(hrs * 17.5), solarCover = Math.round(Math.min(hrs, 3.5) * 100) / 100;
      var sel = h('select', { 'aria-label': 'Load-shedding stage scenario', onchange: function () { S.stage = +sel.value; cx.refresh(); } }, [0, 1, 2, 3, 4, 5, 6].map(function (i) { return h('option', { value: i, selected: i === S.stage }, i === 0 ? 'No load-shedding' : 'Stage ' + i); }));
      return h('div', { class: 'pv-grid' }, PV.banner('info', 'Scenario planner for the packhouse cold chain. Hours are illustrative planning values, not an official schedule.'),
        PV.card('Planning scenario', h('div', { class: 'pv-grid' }, h('div', { class: 'pv-row' }, h('label', null, 'Scenario '), sel),
          h('div', { class: 'pv-grid pv-g3 k' }, PV.kpi('Planned outage per day', hrs + ' h', 'Illustrative'), PV.kpi('Backup demand', PV.num(hrs * load) + ' kWh', load + ' kW packhouse load'), PV.kpi('Generator fuel needed', fuel + ' litres', 'At about 17.5 l/h', fuel > 120 ? 'warn' : 'ok')),
          hrs > 6 ? PV.banner('warn', 'At this level the 71% fuel tank covers about one day. Schedule a diesel delivery.') : PV.banner('ok', 'The cold rooms stay inside their temperature band on the standby generator.'))),
        PV.card('Energy sources at Upington Table Grapes (now)', PV.hbar([{ l: 'Solar array', v: 212, c: 'var(--ok)' }, { l: 'Grid supply', v: 64 }, { l: 'Battery discharge', v: 18 }], { fmt: function (q) { return q + ' kW'; } })));
    },
    assets: function (cx) {
      return PV.card('Assets and equipment', PV.table([{ k: 'id', label: 'Asset' }, { k: 'name', label: 'Name', fmt: function (v) { return h('b', null, v); } }, { k: 'site', label: 'Site' }, { k: 'kind', label: 'Type' }, { k: 'state', label: 'State', fmt: function (v) { return ch(v); } }, { k: 'service', label: 'Next service' }], assets, { placeholder: 'Search assets', filters: [{ k: 'kind', label: 'Type', options: ['Irrigation', 'Pumping', 'Energy', 'Sensor'] }],
        onRow: function (a) { cx.openPanel(a.name, PV.kv([['Asset', a.id], ['Site', a.site], ['Type', a.kind], ['State', ch(a.state)], ['Next service', a.service]]), [PV.btn('Schedule maintenance', { kind: 'pri', on: function () { maint.push({ id: 'MT-' + (62 + maint.length), eq: a.name, site: a.site, task: 'Inspection requested', due: '2026-02-12', status: 'Scheduled' }); cx.closePanel(); cx.toast('Maintenance scheduled for ' + a.name + ' on 2026-02-12'); } })]); } }));
    },
    maint: function (cx) {
      var l = h('div', { class: 'pv-grid' }); maint.forEach(function (m) { l.appendChild(h('div', { class: 'in-pm' }, h('div', null, h('b', null, m.task), h('small', null, m.id + ' \u00b7 ' + m.eq + ' \u00b7 ' + m.site)), h('span', { class: 'in-due' }, 'Due ', h('b', null, m.due)), ch(m.status), m.status === 'Done' ? PV.chip('Complete', 'ok') : PV.btn('Mark done', { on: function () { m.status = 'Done'; cx.refresh(); cx.toast(m.id + ' completed'); } }))); });
      return PV.card('Maintenance schedule', l);
    },
    alerts: function (cx) {
      var l = h('div', { class: 'pv-grid' });
      alerts.forEach(function (a) { l.appendChild(h('div', { class: 'in-al' }, ch(a.sev), h('div', null, h('b', null, a.title), h('small', null, a.id + ' \u00b7 ' + a.site + ' \u00b7 ' + a.t)), h('div', { class: 'pv-row' }, ch(a.state),
        a.state === 'Open' ? PV.btn('Acknowledge', { on: function () { a.state = 'Acknowledged'; cx.refresh(); cx.toast(a.id + ' acknowledged'); } }) : null,
        a.state === 'Acknowledged' ? PV.btn('Resolve', { kind: 'pri', on: function () { a.state = 'Resolved'; cx.refresh(); cx.toast(a.id + ' resolved and added to the site history'); } }) : null))); });
      return PV.card('Alerts and incident management', l);
    },
    records: function (cx) {
      return PV.card('Production and operational records', PV.table([{ k: 'd', label: 'Date' }, { k: 'site', label: 'Site' }, { k: 'what', label: 'Record' }, { k: 'v', label: 'Quantity', align: 'r' }, { k: 'u', label: 'Unit' }], records, { placeholder: 'Search records', filters: [{ k: 'site', label: 'Site', options: sites.map(function (s) { return s.name; }) }] }));
    }
  };
  PV.mount(document.getElementById('pv-root'), {
    brand: 'Mapengo Field', mark: 'F', accent: '#3d6b2b', theme: 'light', layout: 'side', env: 'Synthetic readings',
    user: { name: 'Pieter Joubert', role: 'Operations lead' }, searchHint: 'Search assets', notice: '1 incident is open at Ugie.',
    foot: 'Fictional sites. Readings are generated.', onSearch: function (q, cx) { cx.go('assets'); },
    nav: [{ group: 'Monitor' }, { id: 'sites', label: 'Sites', icon: 'map', title: 'Sites overview' }, { id: 'detail', label: 'Site detail', icon: 'droplet', title: 'Site detail and readings' }, { id: 'energy', label: 'Energy', icon: 'bolt', title: 'Energy and load-shedding scenario' }, { id: 'alerts', label: 'Incidents', icon: 'bell', badge: '2' }, { group: 'Operate' }, { id: 'assets', label: 'Assets', icon: 'box' }, { id: 'maint', label: 'Maintenance', icon: 'wrench' }, { id: 'records', label: 'Records', icon: 'list', title: 'Production records' }],
    views: views
  });
})();
