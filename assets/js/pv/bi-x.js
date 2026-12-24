/* BI product: scenario report with provincial cartogram and metric lineage. Synthetic data. */
(function () {
  var h = PV.h, zar = PV.zar;
  var prov = [
    { c: 'LP', n: 'Limpopo', r: 3, cl: 2, rev: 38.2, g: 6.1 }, { c: 'NW', n: 'North West', r: 4, cl: 1, rev: 44.7, g: 4.2 }, { c: 'GP', n: 'Gauteng', r: 4, cl: 2, rev: 126.4, g: 9.8 }, { c: 'MP', n: 'Mpumalanga', r: 4, cl: 3, rev: 41.9, g: 3.1 },
    { c: 'NC', n: 'Northern Cape', r: 5, cl: 1, rev: 17.3, g: -1.4 }, { c: 'FS', n: 'Free State', r: 5, cl: 2, rev: 29.8, g: 2.2 }, { c: 'KZN', n: 'KwaZulu-Natal', r: 5, cl: 3, rev: 71.6, g: 7.4 },
    { c: 'EC', n: 'Eastern Cape', r: 6, cl: 2, rev: 33.5, g: -3.2 }, { c: 'WC', n: 'Western Cape', r: 7, cl: 1, rev: 88.1, g: 8.6 }
  ];
  var base = [20.1, 19.4, 21.8, 22.6, 23.9, 24.4, 25.2, 25.8, 27.1, 28.0, 29.6, 31.2];
  var mo = ['Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb'];
  var S = { price: 0, vol: 0, cost: 0, sel: 'GP', explain: null };
  var defs = { 'Revenue': ['Invoiced sales excluding VAT, by invoice date.', 'sum(invoice_lines.net_amount)', 'Sales ledger export', 'Today 06:00'], 'Gross margin': ['Revenue less cost of sales, as a share of revenue.', '(revenue - cost_of_sales) / revenue', 'Sales and stock ledgers', 'Today 06:00'], 'Scenario revenue': ['Baseline forecast adjusted by the price and volume changes you set.', 'baseline x (1 + price) x (1 + volume)', 'Forecast model v3 (seasonal trend), illustrative', 'Recomputed on screen'] };
  function scen() { return base.map(function (b) { return Math.round(b * (1 + S.price / 100) * (1 + S.vol / 100) * 10) / 10; }); }
  function sl(label, key, min, max, cx) { var o = h('output', null, (S[key] > 0 ? '+' : '') + S[key] + '%'); var i = h('input', { type: 'range', min: min, max: max, value: S[key], 'aria-label': label, oninput: function () { S[key] = +i.value; cx.refresh(); } }); return h('label', { class: 'bx-s' }, h('span', null, label, o), i); }
  function metric(cx, name, val) { return h('button', { type: 'button', class: 'bx-m', onclick: function () { var d = defs[name]; cx.openPanel(name, h('div', { class: 'pv-grid' }, h('p', null, d[0]), PV.kv([['Formula', h('code', null, d[1])], ['Source', d[2]], ['Last refreshed', d[3]], ['Quality checks', '3 of 3 passed (demonstration)']]))); } }, h('small', null, name + ' \u24d8'), h('b', null, val)); }
  function report(cx) {
    var sc = scen(), tb = base.reduce(function (a, b) { return a + b; }, 0), ts = sc.reduce(function (a, b) { return a + b; }, 0);
    var gm = Math.round((38 + S.price * .6 - S.cost * .5) * 10) / 10;
    var side = h('aside', { class: 'bx-rail' }, h('h3', null, 'Scenario'), sl('Price change', 'price', -10, 10, cx), sl('Volume change', 'vol', -20, 20, cx), sl('Cost inflation', 'cost', 0, 15, cx), PV.btn('Reset', { on: function () { S.price = S.vol = S.cost = 0; cx.refresh(); } }), h('p', { class: 'ai-note' }, 'Move a slider. Every figure and chart updates. Forecast values are illustrative.'));
    var tiles = h('div', { class: 'bx-map', role: 'group', 'aria-label': 'Revenue growth by province' }); prov.forEach(function (p) { var gcl = p.g >= 6 ? 'g3' : p.g >= 3 ? 'g2' : p.g >= 0 ? 'g1' : 'neg'; var b = h('button', { type: 'button', class: 'bx-t ' + gcl + (S.sel === p.c ? ' on' : ''), style: 'grid-row:' + (p.r - 2) + ';grid-column:' + p.cl, 'aria-label': p.n + ' ' + p.g + '% growth', onclick: function () { S.sel = p.c; cx.refresh(); } }, h('b', null, p.c), h('small', null, (p.g > 0 ? '+' : '') + p.g + '%')); tiles.appendChild(b); });
    var P = prov.filter(function (p) { return p.c === S.sel; })[0];
    var main = h('div', { class: 'bx-doc' },
      h('div', null, h('p', { class: 'sec-note' }, 'Quarterly performance report \u00b7 synthetic data'), h('h3', null, 'Revenue is on track, with growth concentrated in three provinces')),
      h('p', { class: 'bx-nar' }, 'Over the next 12 months the scenario delivers ', h('b', null, 'R ' + ts.toFixed(1) + ' m'), ', which is ', h('b', null, ((ts / tb - 1) * 100).toFixed(1) + '%'), ' ' + (ts >= tb ? 'above' : 'below') + ' the baseline of R ' + tb.toFixed(1) + ' m. Gross margin lands near ', h('b', null, gm + '%'), '. Gauteng, Western Cape and KwaZulu-Natal lead growth, while the Eastern Cape and Northern Cape are shrinking.'),
      h('div', { class: 'bx-mets' }, metric(cx, 'Scenario revenue', 'R ' + ts.toFixed(1) + ' m'), metric(cx, 'Revenue', 'R ' + tb.toFixed(1) + ' m baseline'), metric(cx, 'Gross margin', gm + '%')),
      PV.card('Baseline against scenario, monthly revenue', PV.line({ x: mo, series: [{ name: 'Scenario', c: '#0f8a7e', v: sc }, { name: 'Baseline forecast', c: '#5b6577', v: base, dash: true }], unit: 'R million per month, excl. VAT', label: 'Baseline and scenario revenue', yfmt: function (v) { return v.toFixed(0); } })),
      h('div', { class: 'pv-grid pv-g2' }, PV.card('Growth by province (cartogram)', h('div', null, tiles, h('p', { class: 'ai-note' }, 'Each tile is a province, placed roughly where it sits. Darker is faster growth.'))), PV.card(P.n, PV.kv([['Revenue, last 12 months', 'R ' + P.rev + ' m'], ['Growth year on year', (P.g > 0 ? '+' : '') + P.g + '%'], ['Share of national revenue', (P.rev / 491.5 * 100).toFixed(1) + '%'], ['Reading', P.g < 0 ? 'Shrinking. Review pricing and coverage.' : P.g > 6 ? 'Strong growth.' : 'Steady.']]))));
    return h('div', { class: 'px-split', style: 'grid-template-columns:260px minmax(0,1fr)' }, side, h('div', { class: 'px-pane', style: 'padding:20px' }, main));
  }
  function lineage(cx) {
    var rows = [{ s: 'Sales ledger', t: 'Nightly export', fresh: 'Today 06:00', q: 'Passed', n: 'Revenue, margin' }, { s: 'Stock ledger', t: 'Nightly export', fresh: 'Today 06:00', q: 'Passed', n: 'Cost of sales' }, { s: 'Branch targets', t: 'Manual upload', fresh: '12 days ago', q: 'Stale', n: 'Target comparison' }];
    var flow = h('div', { class: 'bx-flow' }, ['Source systems', 'Load and validate', 'Model (revenue, margin)', 'This report'].map(function (x, i) { return h('div', { class: 'bx-fn' }, h('b', null, x), h('small', null, ['Sales and stock ledgers, branch targets', 'Type, duplicate and total checks', 'Definitions are versioned', 'Filters and scenarios on screen'][i])); }));
    return h('div', { class: 'pv-grid' }, PV.card('Data lineage', flow), PV.card('Source quality', PV.table([{ k: 's', label: 'Source' }, { k: 't', label: 'Load' }, { k: 'fresh', label: 'Last refreshed' }, { k: 'q', label: 'Checks', fmt: function (v) { return PV.chip(v, v === 'Passed' ? 'ok' : 'warn'); } }, { k: 'n', label: 'Feeds' }], rows, { search: false })));
  }
  PV.ext = PV.ext || {}; PV.ext.pending = { start: 'report', bleed: ['report'], nav: [{ id: 'report', label: 'Scenario report', title: 'Scenario report', icon: 'chart' }, { id: 'lineage', label: 'Lineage and quality', title: 'Data lineage and quality', icon: 'link' }], views: { report: report, lineage: lineage } };
})();
