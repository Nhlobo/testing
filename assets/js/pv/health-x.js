/* Healthcare product: appointment calendar, reception board and patient journey. Synthetic patients only. */
(function () {
  var h = PV.h;
  var pr = [{ id: 'a', n: 'Dr N. Sithole' }, { id: 'b', n: 'Dr A. Pillay' }, { id: 'c', n: 'Sr L. Jacobs' }];
  var hrs = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00'];
  var days = ['Mon 2', 'Tue 3', 'Wed 4', 'Thu 5', 'Fri 6'];
  var ap = [[1, 0, 'a', 'DEMO-0142', 'Follow-up'], [1, 1, 'b', 'DEMO-0157', 'New visit'], [1, 2, 'a', 'DEMO-0188', 'Review'], [1, 2, 'c', 'DEMO-0163', 'Nurse visit'], [1, 4, 'b', 'DEMO-0171', 'Child visit'], [0, 1, 'a', 'DEMO-0188', 'Follow-up'], [2, 3, 'c', 'DEMO-0142', 'Nurse visit'], [3, 5, 'b', 'DEMO-0157', 'Follow-up'], [4, 0, 'a', 'DEMO-0163', 'Review']].map(function (x, i) { return { id: i, d: x[0], t: x[1], p: x[2], pt: x[3], k: x[4] }; });
  var board = { Expected: [['DEMO-0142', '08:00', 'Dr N. Sithole'], ['DEMO-0157', '09:00', 'Dr A. Pillay'], ['DEMO-0171', '12:00', 'Dr A. Pillay']], Arrived: [['DEMO-0188', '10:00', 'Dr N. Sithole']], 'With practitioner': [['DEMO-0163', '10:00', 'Sr L. Jacobs']], Done: [] };
  var order = ['Expected', 'Arrived', 'With practitioner', 'Done'];
  var S = { day: 1, wk: 0 };
  function calendar(cx) {
    var g = h('div', { class: 'hx-cal', role: 'grid' }), shown = days.map(function (d, i) { return i; });
    g.appendChild(h('div', { class: 'hx-c hx-h' }));
    days.forEach(function (d, i) { g.appendChild(h('div', { class: 'hx-c hx-h' + (i === S.day ? ' today' : '') }, d)); });
    hrs.forEach(function (t, r) { g.appendChild(h('div', { class: 'hx-c hx-t' }, t)); days.forEach(function (d, di) { var cell = h('div', { class: 'hx-c' }); ap.filter(function (a) { return a.d === di && a.t === r; }).forEach(function (a) { cell.appendChild(h('button', { type: 'button', class: 'hx-a p' + a.p, onclick: function () { journey(cx, a); } }, h('b', null, a.pt), h('small', null, a.k + ' \u00b7 ' + pr.filter(function (x) { return x.id === a.p; })[0].n.split(' ').pop()))); }); if (!cell.childNodes.length) cell.appendChild(h('button', { type: 'button', class: 'hx-free', 'aria-label': 'Book ' + d + ' ' + t, onclick: function () { ap.push({ id: ap.length, d: di, t: r, p: 'a', pt: 'DEMO-0188', k: 'New visit' }); cx.toast('Booked DEMO-0188 on ' + d + ' at ' + t + ' with Dr N. Sithole. Reminder scheduled.'); cx.refresh(); } }, '+')); g.appendChild(cell); }); });
    var leg = h('div', { class: 'hx-leg' }, pr.map(function (p) { return h('span', null, h('i', { class: 'p' + p.id }), p.n); }), h('span', { class: 'sec-note' }, 'Select an appointment for the patient journey. Select + to book a free hour.'));
    return h('div', { class: 'hx-wrap' }, h('div', { class: 'hx-bar' }, h('b', null, 'Week of 2 February 2026'), leg), h('div', { class: 'pv-tw' }, g));
  }
  function journey(cx, a) {
    var done = a.d < S.day;
    cx.openPanel(a.pt + ' \u00b7 ' + days[a.d], h('div', { class: 'pv-grid' }, PV.kv([['Appointment', hrs[a.t] + ', ' + a.k], ['Practitioner', pr.filter(function (x) { return x.id === a.p; })[0].n], ['Consent on file', a.pt === 'DEMO-0163' ? PV.chip('Expired', 'err') : PV.chip('Signed', 'ok')]]), h('h3', { class: 'in-h3' }, 'Patient journey'), PV.timeline([{ t: 'Day -2', title: 'Appointment booked', text: 'By reception', kind: '' }, { t: 'Day -1', title: 'Reminder sent', text: 'WhatsApp, no health details', kind: 'ok' }, { t: 'Day 0', title: done ? 'Checked in and seen' : 'Check-in', text: done ? 'Visit completed' : 'Pending', kind: done ? 'ok' : 'warn' }, { t: 'After', title: 'Follow-up', text: 'Administrative follow-up task created', kind: '' }])), [PV.btn('Open reception board', { on: function () { cx.closePanel(); cx.go('reception'); } })]);
  }
  function reception(cx) {
    var cols = h('div', { class: 'hx-board' });
    order.forEach(function (c, ci) { var col = h('div', { class: 'hx-col' }, h('div', { class: 'px-ph', style: 'position:static' }, c + ' \u00b7 ' + board[c].length)); board[c].forEach(function (p, pi) { col.appendChild(h('div', { class: 'hx-card' }, h('b', null, p[0]), h('small', null, p[1] + ' \u00b7 ' + p[2]), ci < 3 ? PV.btn(['Check in', 'Send to practitioner', 'Complete visit'][ci], { on: function () { board[c].splice(pi, 1); board[order[ci + 1]].push(p); cx.toast(p[0] + ': ' + order[ci + 1].toLowerCase()); cx.refresh(); } }) : PV.chip('Done', 'ok'))); }); if (!board[c].length) col.appendChild(h('p', { class: 'ai-note', style: 'padding:12px' }, 'No one here.')); cols.appendChild(col); });
    return h('div', { class: 'hx-wrap' }, h('div', { class: 'hx-bar' }, h('b', null, 'Reception, Tuesday 3 February'), h('span', { class: 'sec-note' }, 'Move each patient along. Names are never shown, only synthetic IDs.')), cols);
  }
  PV.ext = PV.ext || {}; PV.ext.pending = { redirect: { overview: 'calendar', schedule: 'calendar' }, layout: 'rail', start: 'calendar', bleed: ['calendar', 'reception'], drop: ['overview', 'schedule'], nav: [{ id: 'calendar', label: 'Calendar', title: 'Appointment calendar', icon: 'calendar' }, { id: 'reception', label: 'Reception', title: 'Reception and check-in', icon: 'users' }], views: { calendar: calendar, reception: reception } };
})();
