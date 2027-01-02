/* Security product: investigation workspace with correlation graph. Synthetic data. */
(function () {
  var h = PV.h;
  var cases = [
    { id: 'INC-0412', title: 'Impossible travel, finance user', sev: 'High', ent: 'u1' },
    { id: 'INC-0411', title: 'Repeated failed sign-ins, service account', sev: 'Medium', ent: 'u3' },
    { id: 'INC-0409', title: 'New device registered for an administrator', sev: 'Low', ent: 'd2' }
  ];
  var ents = {
    u1: { k: 'User', n: 'Lerato Mokoena', sub: 'Accounts payable, standard role', f: [['Role', 'AP clerk'], ['MFA', 'Enabled'], ['Last password change', '212 days ago'], ['Usual location', 'Johannesburg']] },
    d1: { k: 'Device', n: 'LAPTOP-AP-014', sub: 'Managed laptop, last seen 17:55 Johannesburg', f: [['Owner', 'Lerato Mokoena'], ['Disk encryption', 'On'], ['Patch level', 'Current']] },
    ip1: { k: 'IP address', n: '203.0.113.48', sub: 'Documentation range, shown as an unknown foreign address', f: [['Country (synthetic)', 'Outside South Africa'], ['Seen before', 'No'], ['Sign-ins', '3 failed, 1 successful']] },
    r1: { k: 'Resource', n: 'Supplier bank details', sub: '12 records opened in 4 minutes', f: [['Classification', 'Restricted'], ['Normal rate for this user', '0 to 2 per week']] },
    u3: { k: 'Service account', n: 'svc-report-export', sub: 'Nightly report job', f: [['Owner', 'IT operations'], ['Failed sign-ins', '41 in 10 minutes']] },
    d2: { k: 'Device', n: 'ADMIN-PC-7 (new)', sub: 'Registered today 08:12', f: [['Owner', 'Pieter van Wyk'], ['Registered by', 'The owner, with MFA']] }
  };
  var graph = { u1: [['d1', 'signed in from'], ['ip1', 'signed in from'], ['r1', 'accessed']], ip1: [['u1', '']], d1: [], r1: [], u3: [], d2: [] };
  var tl = { 'INC-0412': [{ t: '17:55', title: 'Normal sign-in', text: 'Johannesburg, managed laptop', kind: 'ok' }, { t: '18:10', title: 'Sign-in from an unfamiliar address', text: 'Outside South Africa, 15 minutes later', kind: 'err' }, { t: '18:12', title: 'Supplier bank details opened', text: '12 records in 4 minutes', kind: 'warn' }, { t: '18:20', title: 'Alert raised and assigned', text: 'To the on-call security analyst', kind: 'pa' }], 'INC-0411': [{ t: '02:00', title: 'Nightly export started', kind: 'ok' }, { t: '02:03', title: '41 failed sign-ins', text: 'Password expired', kind: 'warn' }], 'INC-0409': [{ t: '08:12', title: 'Device registered', text: 'MFA approved by the owner', kind: 'ok' }] };
  var S = { c: 'INC-0412', sel: 'u1', done: {} };
  function nodeLayout(c) {
    var main = ents[c.ent] ? c.ent : 'u1';
    var list = [main].concat((graph[main] || []).map(function (x) { return x[0]; }));
    var pos = [[300, 120]], ring = [[110, 50], [110, 190], [490, 120], [490, 40], [490, 200]];
    return { main: main, list: list, pos: pos.concat(ring) };
  }
  function investigate(cx) {
    var c = cases.filter(function (x) { return x.id === S.c; })[0], L = nodeLayout(c);
    var left = h('div', { class: 'px-pane' }, h('div', { class: 'px-ph' }, 'Open investigations'), cases.map(function (x) { return h('button', { type: 'button', class: 'px-item' + (x.id === S.c ? ' on' : ''), onclick: function () { S.c = x.id; S.sel = x.ent; cx.refresh(); } }, h('b', null, x.id), h('span', null, x.title), PV.chip(x.sev, x.sev === 'High' ? 'err' : x.sev === 'Medium' ? 'warn' : '')); }));
    var svg = '<svg viewBox="0 0 600 240" class="sx-g" role="img" aria-label="Correlation graph for ' + c.id + '">';
    L.list.forEach(function (id, i) { if (i) svg += '<line x1="300" y1="120" x2="' + L.pos[i][0] + '" y2="' + L.pos[i][1] + '" stroke="#9aa5b5" stroke-width="1.5"/>'; });
    L.list.forEach(function (id, i) { var e = ents[id], p = L.pos[i]; svg += '<g class="sxn' + (S.sel === id ? ' on' : '') + '" data-id="' + id + '" tabindex="0" role="button" aria-label="' + e.k + ' ' + e.n + '"><rect x="' + (p[0] - 62) + '" y="' + (p[1] - 22) + '" width="124" height="44"/><text x="' + p[0] + '" y="' + (p[1] - 4) + '" text-anchor="middle" class="k">' + e.k + '</text><text x="' + p[0] + '" y="' + (p[1] + 13) + '" text-anchor="middle">' + (e.n.length > 18 ? e.n.slice(0, 17) + '\u2026' : e.n) + '</text></g>'; });
    var gb = h('div', { class: 'pv-card' }); gb.innerHTML = '<header><h3>Correlation: who, what device, from where, to which data</h3></header><div style="padding:8px 12px">' + svg + '</svg></div>';
    [].forEach.call(gb.querySelectorAll('.sxn'), function (g) { var f = function () { S.sel = g.getAttribute('data-id'); cx.refresh(); }; g.addEventListener('click', f); g.addEventListener('keydown', function (e) { if (e.key === 'Enter') f(); }); });
    var centre = h('div', { class: 'px-pane', style: 'padding:16px;display:grid;gap:16px;align-content:start' }, h('div', null, h('h3', null, c.title), h('p', { class: 'sec-note' }, c.id + ' \u00b7 severity ' + c.sev.toLowerCase())), gb, PV.card('Event timeline', PV.timeline(tl[c.id])));
    var e = ents[S.sel], act = S.done[S.sel] || [];
    function doit(label) { return PV.btn(label, { disabled: act.indexOf(label) > -1, kind: label.indexOf('Revoke') === 0 ? 'pri' : '', on: function () { (S.done[S.sel] = act).push(label); tl[c.id].push({ t: 'Now', title: label, text: 'Done by Pieter van Wyk. Recorded in the audit trail.', kind: 'ok' }); cx.toast(label + ': done for ' + e.n); cx.refresh(); } }); }
    var right = h('div', { class: 'px-pane' }, h('div', { class: 'px-ph' }, e.k + ' detail'), h('div', { style: 'padding:16px;display:grid;gap:14px' }, h('div', null, h('h3', null, e.n), h('p', { class: 'sec-note' }, e.sub)), PV.kv(e.f),
      h('div', { class: 'pv-row' }, e.k === 'Device' ? doit('Isolate device') : e.k === 'IP address' ? doit('Block address') : doit('Revoke sessions'), e.k === 'User' || e.k === 'Service account' ? doit('Require password reset') : null), act.length ? PV.banner('ok', act.join(', ') + ' recorded.') : h('p', { class: 'ai-note' }, 'Every action is written to the audit trail with the person who took it.')));
    return h('div', { class: 'px-split', style: 'grid-template-columns:260px minmax(0,1fr) 320px' }, left, centre, right);
  }
  PV.ext = PV.ext || {}; PV.ext.pending = { start: 'investigate', bleed: ['investigate'], nav: [{ group: 'Investigate' }, { id: 'investigate', label: 'Investigation workspace', title: 'Investigation workspace', icon: 'eye' }], views: { investigate: investigate } };
})();
