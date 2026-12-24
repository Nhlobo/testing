/* Industrial product: interactive plant layout with asset inspection. Synthetic data. */
(function () {
  var h = PV.h;
  var A = {
    cr: { n: 'Primary crusher C-01', x: 40, y: 60, w: 130, h: 80, cond: 'Fair', hrs: 41820, chk: ['Liners worn within limits', 'Bearing temperature normal', 'Guards in place', 'Lubrication level OK'], bad: [1], hist: ['2026-01-14 Liner replacement', '2025-11-02 Bearing temperature alert'] },
    cv: { n: 'Conveyor CV-14', x: 220, y: 90, w: 190, h: 22, cond: 'Poor', hrs: 36410, chk: ['Belt tracking within limits', 'Idlers turning freely', 'Pull-cords tested', 'Splice intact'], bad: [0, 1], hist: ['2026-01-29 Belt tracking fault (third this week)', '2026-01-05 Six idlers replaced'] },
    sp: { n: 'Stockpile and feeder', x: 440, y: 50, w: 120, h: 100, cond: 'Good', hrs: 0, chk: ['Feeder gate operates', 'Drainage clear', 'Berm intact'], bad: [], hist: ['2025-12-12 Feeder inspection passed'] },
    ws: { n: 'Workshop', x: 40, y: 190, w: 140, h: 70, cond: 'Good', hrs: 0, chk: ['Lifting tackle certificate valid', 'Fire extinguishers charged'], bad: [], hist: ['2026-01-10 Statutory inspection passed'] },
    wh: { n: 'Warehouse and stores', x: 220, y: 190, w: 150, h: 70, cond: 'Good', hrs: 0, chk: ['Racking inspected', 'Bin labels correct'], bad: [], hist: ['2026-01-20 Stock count completed'] },
    wb: { n: 'Weighbridge', x: 440, y: 190, w: 120, h: 70, cond: 'Fair', hrs: 0, chk: ['Calibration certificate valid', 'Display readable'], bad: [0], hist: ['2025-08-02 Calibrated'] }
  };
  var S = { sel: 'cv', wo: [], results: {} };
  var col = { Good: '#4cc38a', Fair: '#e0a84a', Poor: '#ef6b5e' };
  function plant(cx) {
    var s = '<svg viewBox="0 0 600 290" class="ix-p" role="img" aria-label="Plant layout. Select a unit to inspect it."><rect x="0" y="0" width="600" height="290" fill="#10141a"/><path d="M0 165h600" stroke="#2a313c" stroke-dasharray="6 6"/><text x="12" y="16" class="ix-l">Rustenburg Concentrator. Schematic, not to scale.</text>';
    s += '<path class="ix-flow" d="M170 101h50M410 101h30" stroke="#e0a030" stroke-width="3" fill="none"/>';
    Object.keys(A).forEach(function (k) { var a = A[k], c = col[a.cond]; s += '<g class="ix-u' + (S.sel === k ? ' on' : '') + '" data-k="' + k + '" tabindex="0" role="button" aria-label="' + a.n + ', condition ' + a.cond + '"><rect x="' + a.x + '" y="' + a.y + '" width="' + a.w + '" height="' + a.h + '"/><circle cx="' + (a.x + 12) + '" cy="' + (a.y + 12) + '" r="5" fill="' + c + '"/><text x="' + (a.x + a.w / 2) + '" y="' + (a.y + a.h / 2 + 4) + '" text-anchor="middle">' + a.n + '</text></g>'; });
    var box = h('div', { class: 'px-pane', style: 'padding:0;background:#10141a' }); box.innerHTML = s + '</svg>';
    [].forEach.call(box.querySelectorAll('.ix-u'), function (g) { var f = function () { S.sel = g.getAttribute('data-k'); cx.refresh(); }; g.addEventListener('click', f); g.addEventListener('keydown', function (e) { if (e.key === 'Enter') f(); }); });
    var a = A[S.sel], r = S.results[S.sel] || {}, fails = a.chk.filter(function (c, i) { return (r[i] != null ? !r[i] : a.bad.indexOf(i) > -1); }).length;
    var list = h('div', { class: 'pv-grid' }, a.chk.map(function (c, i) { var ok = r[i] != null ? r[i] : a.bad.indexOf(i) < 0; return h('label', { class: 'ix-c' }, h('input', { type: 'checkbox', checked: ok, onchange: function (e) { (S.results[S.sel] = S.results[S.sel] || {})[i] = e.target.checked; cx.refresh(); } }), h('span', null, c), PV.chip(ok ? 'Pass' : 'Fail', ok ? 'ok' : 'err')); }));
    var woExists = S.wo.indexOf(S.sel) > -1;
    var right = h('div', { class: 'px-pane', style: 'padding:0' }, h('div', { class: 'px-ph' }, 'Inspection'), h('div', { style: 'padding:16px;display:grid;gap:14px' }, h('div', null, h('h3', null, a.n), h('p', { class: 'sec-note' }, 'Condition ' + a.cond + (a.hrs ? ' \u00b7 ' + PV.num(a.hrs) + ' run hours' : ''))), list,
      fails ? PV.banner('warn', fails + ' check' + (fails > 1 ? 's' : '') + ' failed. Raise a work order.') : PV.banner('ok', 'All checks pass.'),
      PV.btn(woExists ? 'Work order raised' : 'Raise work order', { kind: 'pri', disabled: !fails || woExists, on: function () { S.wo.push(S.sel); cx.toast('Work order raised for ' + a.n + '. Crew assigned for tomorrow 06:00.'); cx.refresh(); } }), h('h3', { class: 'in-h3' }, 'History'), PV.timeline(a.hist.map(function (x) { return { t: x.slice(0, 10), title: x.slice(11) }; }))));
    return h('div', { class: 'px-split', style: 'grid-template-columns:minmax(0,1fr) 340px' }, box, right);
  }
  function cal(cx) {
    var days = ['Mon 2', 'Tue 3', 'Wed 4', 'Thu 5', 'Fri 6'], jobs = [[0, 'Lubrication round, crusher', 'Crew A'], [1, 'Belt realignment, CV-14', 'Crew B'], [1, 'Weighbridge calibration', 'Contractor'], [2, 'Hose replacement, HT-207', 'Mobile workshop'], [3, '500 h service, HT-207', 'Mobile workshop'], [4, 'Idler change, CV-14', 'Crew B']];
    var g = h('div', { class: 'ix-cal' }); days.forEach(function (d, i) { var c = h('div', { class: 'ix-day' }, h('b', null, d)); jobs.filter(function (j) { return j[0] === i; }).forEach(function (j) { c.appendChild(h('button', { type: 'button', class: 'ix-job', onclick: function () { cx.toast(j[1] + ' \u00b7 ' + j[2]); } }, j[1], h('small', null, j[2]))); }); g.appendChild(c); });
    return h('div', { class: 'pv-grid' }, PV.card('Maintenance planning, week of 2 February 2026', g));
  }
  PV.ext = PV.ext || {}; PV.ext.pending = { redirect: { sites: 'plant' }, layout: 'rail', start: 'plant', bleed: ['plant'], drop: ['sites'], nav: [{ id: 'plant', label: 'Site layout', title: 'Rustenburg Concentrator, site layout', icon: 'factory' }, { id: 'cal', label: 'Maintenance calendar', title: 'Maintenance planning calendar', icon: 'clock' }], views: { plant: plant, cal: cal } };
})();
