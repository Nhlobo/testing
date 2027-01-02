(function () {
  var h = PV.h;
  var M = ['Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb'];
  var regions = { Gauteng: 1.0, 'Western Cape': .62, 'KwaZulu-Natal': .55, 'Eastern Cape': .31 };
  var units = { Retail: .5, Wholesale: .32, Online: .18 };
  var seas = [.92, .9, .94, .96, .95, .98, 1.0, 1.04, 1.12, 1.3, .86, .9];
  function rev(r, u, m, yr) { var v = 9.6 * regions[r] * units[u] * seas[m] * (yr ? 1 : 1.09); var wob = 1 + ((r.length * 7 + u.length * 3 + m * 5) % 9 - 4) / 100; return v * wob; } // R millions
  var F = { period: 12, region: 'All', unit: 'All' }, S = { branch: null };
  function pick(f) { return Object.keys(f).filter(function (k) { return true; }); }
  function sel(region, unit) { return { r: region === 'All' ? Object.keys(regions) : [region], u: unit === 'All' ? Object.keys(units) : [unit] }; }
  function series(yr, from) { var s = sel(F.region, F.unit), out = []; for (var m = 0; m < 12; m++) { var t = 0; s.r.forEach(function (r) { s.u.forEach(function (u) { t += rev(r, u, m, yr); }); }); out.push(t); } return out.slice(12 - from); }
  function forecast() { var a = series(0, 12), last = a.slice(-3).reduce(function (x, y) { return x + y; }, 0) / 3, base = series(1, 12), g = a.reduce(function (x, y) { return x + y; }, 0) / base.reduce(function (x, y) { return x + y; }, 0); return [0, 1, 2].map(function (i) { return rev2(seas[i] * (a[0] / seas[0]) * g * 0.99 + last * 0.0); }); }
  function rev2(x) { return x; }
  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  function f1(v) { return v.toFixed(1); }
  function filterBar(cx) {
    function sl(label, key, opts) { var s = h('select', { 'aria-label': label, onchange: function () { F[key] = key === 'period' ? +s.value : s.value; cx.refresh(); } }); opts.forEach(function (o) { s.appendChild(h('option', { value: o[0], selected: String(F[key]) === String(o[0]) }, o[1])); }); return h('label', { class: 'bi-f' }, h('small', null, label), s); }
    return h('div', { class: 'bi-filters' }, sl('Period', 'period', [[12, 'Last 12 months'], [6, 'Last 6 months'], [3, 'Last 3 months']]), sl('Region', 'region', [['All', 'All regions']].concat(Object.keys(regions).map(function (r) { return [r, r]; }))), sl('Business unit', 'unit', [['All', 'All units']].concat(Object.keys(units).map(function (u) { return [u, u]; }))), h('span', { class: 'bi-ref' }, 'Data refreshed today 06:00'));
  }
  var views = {
    exec: function (cx) {
      var cur = series(0, F.period), prev = series(1, F.period), tot = sum(cur), ptot = sum(prev), g = (tot / ptot - 1) * 100;
      var labels = M.slice(12 - F.period), full = series(0, 12), fc = forecast(), x = M.concat(['Mar*', 'Apr*', 'May*']).slice(12 - F.period).concat(F.period === 12 ? [] : []);
      var xs = M.slice(12 - F.period).concat(['Mar', 'Apr', 'May']);
      var a = series(0, F.period).concat([null, null, null]), pr = series(1, F.period).concat([null, null, null]);
      var f = []; for (var i = 0; i < F.period - 1; i++) f.push(null); f.push(cur[cur.length - 1]); f = f.concat(fc);
      var sel2 = sel(F.region, F.unit), byU = Object.keys(units).filter(function (u) { return sel2.u.indexOf(u) > -1; }).map(function (u) { var t = 0; for (var m = 12 - F.period; m < 12; m++) sel2.r.forEach(function (r) { t += rev(r, u, m, 0); }); return { l: u, v: +t.toFixed(1) }; });
      return h('div', { class: 'pv-grid' }, filterBar(cx),
        h('div', { class: 'pv-grid pv-g4 k' }, PV.kpi('Revenue, ' + (F.period === 12 ? '12 months' : F.period + ' months'), 'R ' + f1(tot) + ' m', 'Before VAT'), PV.kpi('Change on same period last year', (g >= 0 ? '+' : '') + g.toFixed(1) + '%', 'R ' + f1(ptot) + ' m last year', g >= 0 ? 'ok' : 'err'), PV.kpi('Best month', xs[cur.indexOf(Math.max.apply(null, cur))], 'R ' + f1(Math.max.apply(null, cur)) + ' m'), PV.kpi('Forecast, next 3 months', 'R ' + f1(sum(fc)) + ' m', 'Range R ' + f1(sum(fc) * .93) + ' to R ' + f1(sum(fc) * 1.07) + ' m')),
        h('div', { class: 'pv-grid pv-g21' }, PV.card('Revenue, actual against forecast and last year', PV.line({ x: xs, series: [{ name: 'This year', v: a, c: 'var(--pa)' }, { name: 'Forecast', v: f, c: 'var(--pa)', dash: true }, { name: 'Same month last year', v: pr, c: '#9aa4b2' }], unit: 'R millions, ex VAT', yfmt: function (v) { return v.toFixed(0); }, label: 'Revenue trend with forecast', h: 230 })),
          PV.card('Revenue by business unit', h('div', null, PV.hbar(byU, { fmt: function (v) { return 'R ' + v.toFixed(1) + ' m'; } }), h('p', { class: 'bi-n' }, 'Same filters as above. R millions, ex VAT.')))));
    },
    regions: function (cx) {
      var rows = Object.keys(regions).map(function (r) { var t = 0, p = 0; for (var m = 12 - F.period; m < 12; m++) Object.keys(units).forEach(function (u) { if (F.unit === 'All' || F.unit === u) { t += rev(r, u, m, 0); p += rev(r, u, m, 1); } }); return { id: r, rev: t, ch: (t / p - 1) * 100 }; });
      var total = sum(rows.map(function (r) { return r.rev; }));
      var t = PV.table([{ k: 'id', label: 'Region' }, { k: 'rev', label: 'Revenue (R m)', align: 'r', fmt: function (v) { return f1(v); } }, { k: 'share', label: 'Share', align: 'r', sort: false, fmt: function (v, r) { return (r.rev / total * 100).toFixed(0) + '%'; } }, { k: 'ch', label: 'vs last year', align: 'r', fmt: function (v) { return PV.chip((v >= 0 ? '+' : '') + v.toFixed(1) + '%', v >= 0 ? 'ok' : 'err'); } }], rows, { search: false, onRow: function (r) { S.branch = r.id; cx.refresh(); } });
      var sel0 = rows.filter(function (r) { return r.id === S.branch; })[0];
      var br = sel0 ? ['Central', 'North', 'South'].map(function (n, i) { return { l: S.branch + ' ' + n, v: +(sel0.rev * [.46, .33, .21][i]).toFixed(1) }; }) : [];
      return h('div', { class: 'pv-grid' }, filterBar(cx), h('div', { class: 'pv-grid pv-g21' }, PV.card('Regions', t), PV.card(S.branch ? 'Drill-down: ' + S.branch : 'Drill-down', S.branch ? h('div', null, PV.hbar(br, { fmt: function (v) { return 'R ' + v.toFixed(1) + ' m'; } }), h('p', { class: 'bi-n' }, 'Branch split for the selected period. Click another region to compare.')) : PV.empty('Select a region', 'Click a row to see its branches.'))));
    },
    forecast: function (cx) {
      var fc = forecast(), a = series(0, 12), py = series(1, 12), rows = ['Mar', 'Apr', 'May'].map(function (m, i) { return { id: m + ' (forecast)', fc: fc[i], lo: fc[i] * .93, hi: fc[i] * 1.07, ly: py[i] }; });
      return h('div', { class: 'pv-grid' }, filterBar(cx), PV.card('Forecast against last year', PV.table([{ k: 'id', label: 'Month' }, { k: 'ly', label: 'Same month last year', align: 'r', fmt: function (v) { return f1(v); } }, { k: 'lo', label: 'Low', align: 'r', fmt: function (v) { return f1(v); } }, { k: 'fc', label: 'Forecast', align: 'r', fmt: function (v) { return f1(v); } }, { k: 'hi', label: 'High', align: 'r', fmt: function (v) { return f1(v); } }], rows, { search: false }), PV.chip('R millions, ex VAT')), PV.banner('info', 'Method: seasonal pattern from the last 12 months scaled by the year-on-year trend. The range is plus or minus 7%. A forecast is an estimate, not a promise.'));
    },
    sources: function (cx) {
      var src = [{ id: 'Point-of-sale', rows: '412 380', refreshed: 'Today 06:00', status: 'Fresh' }, { id: 'Online orders', rows: '58 902', refreshed: 'Today 06:00', status: 'Fresh' }, { id: 'Wholesale invoices', rows: '9 140', refreshed: 'Yesterday 18:00', status: 'Stale' }, { id: 'Budget file (spreadsheet)', rows: '1 248', refreshed: '3 days ago', status: 'Stale' }];
      return h('div', { class: 'pv-grid' }, PV.card('Data sources', PV.table([{ k: 'id', label: 'Source' }, { k: 'rows', label: 'Rows', align: 'r' }, { k: 'refreshed', label: 'Last refreshed' }, { k: 'status', label: 'Status', fmt: function (v) { return PV.chip(v, v === 'Fresh' ? 'ok' : 'warn'); } }, { k: 'x', label: '', sort: false, fmt: function (v, r) { return r.status === 'Fresh' ? '' : PV.btn('Refresh now', { icon: 'refresh', on: function () { r.status = 'Fresh'; r.refreshed = 'Just now'; cx.toast(r.id + ' refreshed', 'ok'); cx.refresh(); } }); } }], src, { search: false })), PV.banner('info', 'Every figure on the dashboards can be traced to one of these sources.'));
    },
    export: function (cx) {
      var kind = h('select', { 'aria-label': 'Report' }, h('option', { value: 'monthly' }, 'Monthly revenue'), h('option', { value: 'region' }, 'Revenue by region'));
      return h('div', { class: 'pv-grid' }, filterBar(cx), PV.card('Export a report', h('div', { class: 'pv-form' }, h('label', null, 'Report', kind), h('p', { class: 'bi-n' }, 'The export uses the period, region and business unit selected above.'), h('div', { class: 'pv-row' }, PV.btn('Download CSV', { kind: 'pri', icon: 'download', on: function () {
        var lines = ['Month,Revenue (R millions ex VAT),Same month last year'], cur = series(0, F.period), pr = series(1, F.period), xs = M.slice(12 - F.period);
        if (kind.value === 'monthly') xs.forEach(function (m, i) { lines.push(m + ',' + cur[i].toFixed(2) + ',' + pr[i].toFixed(2)); });
        else { lines = ['Region,Revenue (R millions ex VAT)']; Object.keys(regions).forEach(function (r) { var t = 0; for (var m = 12 - F.period; m < 12; m++) Object.keys(units).forEach(function (u) { if (F.unit === 'All' || F.unit === u) t += rev(r, u, m, 0); }); lines.push(r + ',' + t.toFixed(2)); }); }
        var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' })); a.download = 'revenue-report-demo.csv'; document.body.appendChild(a); a.click(); a.remove(); cx.toast('Report downloaded (synthetic data)', 'ok'); } })))));
    }
  };
  PV.mount(document.getElementById('pv-root'), {
    brand: 'Mapengo Insight', mark: 'I', layout: 'top', theme: 'light', accent: '#0b7a6f', env: 'Demonstration data',
    user: { name: 'Zanele Mthembu', role: 'Chief financial officer' }, searchHint: 'Search reports',
    nav: [{ id: 'exec', label: 'Executive overview', title: 'Executive overview', icon: 'chart' }, { id: 'regions', label: 'Regions', title: 'Regional performance', icon: 'map' }, { id: 'forecast', label: 'Forecast', icon: 'bolt' }, { id: 'sources', label: 'Data sources', icon: 'refresh' }, { id: 'export', label: 'Export', title: 'Export reports', icon: 'download' }],
    views: views
  });
})();
