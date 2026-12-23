(function () {
  var h = PV.h;
  var users = [
    { id: 'U-101', name: 'Thandi Mokoena', dept: 'Finance', role: 'Finance approver', mfa: 'On', last: 'Today 07:52', risk: 'Low', status: 'Active' },
    { id: 'U-102', name: 'Pieter van Wyk', dept: 'IT', role: 'Administrator', mfa: 'On', last: 'Today 08:10', risk: 'Low', status: 'Active' },
    { id: 'U-103', name: 'Lerato Sithole', dept: 'Operations', role: 'Operator', mfa: 'Off', last: 'Yesterday', risk: 'Medium', status: 'Active' },
    { id: 'U-104', name: 'Kagiso Dube', dept: 'Procurement', role: 'Buyer', mfa: 'On', last: 'Today 02:41', risk: 'High', status: 'Under review' },
    { id: 'U-105', name: 'Anele Zungu', dept: 'HR', role: 'HR officer', mfa: 'On', last: '3 days ago', risk: 'Low', status: 'Active' },
    { id: 'U-106', name: 'Contractor 07', dept: 'External', role: 'Read only', mfa: 'Off', last: '41 days ago', risk: 'Medium', status: 'Dormant' }
  ];
  var perms = ['View records', 'Edit records', 'Approve payments', 'Export data', 'Manage users'];
  var roles = { 'Operator': [1, 1, 0, 0, 0], 'Buyer': [1, 1, 0, 0, 0], 'Finance approver': [1, 1, 1, 1, 0], 'HR officer': [1, 1, 0, 1, 0], 'Administrator': [1, 1, 0, 1, 1], 'Read only': [1, 0, 0, 0, 0] };
  var events = [
    { id: 1, t: '02:41', user: 'Kagiso Dube', ev: 'Sign-in succeeded', ip: '41.185.xx.xx', place: 'Lagos, NG', sev: 'High', note: 'New country, outside usual hours' },
    { id: 2, t: '02:39', user: 'Kagiso Dube', ev: 'Sign-in failed (3 attempts)', ip: '41.185.xx.xx', place: 'Lagos, NG', sev: 'High', note: 'Password attempts before success' },
    { id: 3, t: '08:10', user: 'Pieter van Wyk', ev: 'Role changed for U-106', ip: '196.25.xx.xx', place: 'Johannesburg, ZA', sev: 'Medium', note: 'Read only extended 30 days' },
    { id: 4, t: '07:52', user: 'Thandi Mokoena', ev: 'Sign-in succeeded', ip: '196.25.xx.xx', place: 'Johannesburg, ZA', sev: 'Low', note: 'Known device' },
    { id: 5, t: 'Yesterday', user: 'Lerato Sithole', ev: 'Export of 4 200 records', ip: '105.21.xx.xx', place: 'Pretoria, ZA', sev: 'Medium', note: 'Larger than her usual export' },
    { id: 6, t: 'Yesterday', user: 'Anele Zungu', ev: 'Sign-in succeeded', ip: '196.25.xx.xx', place: 'Johannesburg, ZA', sev: 'Low', note: 'Known device' }
  ];
  var reviews = [
    { id: 'AR-1', user: 'Contractor 07', access: 'Read only, Finance records', last: '41 days ago', d: null },
    { id: 'AR-2', user: 'Lerato Sithole', access: 'Operator, Operations', last: 'Yesterday', d: null },
    { id: 'AR-3', user: 'Anele Zungu', access: 'HR officer, Employee data', last: '3 days ago', d: null }
  ];
  var S = { inc: { status: 'Open', sessions: true, mfa: false, tl: [{ t: '02:41', title: 'Sign-in from a new country', text: 'After 3 failed attempts', kind: 'err' }, { t: '02:43', title: 'Purchase supplier bank details viewed', text: '12 records opened in 4 minutes', kind: 'warn' }, { t: '02:58', title: 'Alert raised and assigned', text: 'To IT security on call', kind: 'pa' }] } };
  var sk = { High: 'err', Medium: 'warn', Low: 'ok' };
  var views = {
    overview: function (cx) {
      return h('div', { class: 'pv-grid' },
        S.inc.status === 'Open' ? PV.banner('err', 'One incident needs attention: unusual sign-in for Kagiso Dube. Open Investigations to respond.') : PV.banner('ok', 'No open incidents.'),
        h('div', { class: 'pv-grid pv-g4 k' }, PV.kpi('Open incidents', S.inc.status === 'Open' ? 1 : 0, 'Assigned to IT security', S.inc.status === 'Open' ? 'err' : 'ok'), PV.kpi('Users without MFA', users.filter(function (u) { return u.mfa === 'Off' && u.status !== 'Disabled'; }).length, 'Of ' + users.length + ' accounts', 'warn'), PV.kpi('Dormant accounts', users.filter(function (u) { return u.status === 'Dormant'; }).length, 'No sign-in for 30+ days'), PV.kpi('Access reviews due', reviews.filter(function (r) { return !r.d; }).length, 'Quarterly review')),
        h('div', { class: 'pv-grid pv-g21' }, PV.card('Recent sign-in activity', PV.table([{ k: 't', label: 'Time' }, { k: 'user', label: 'User' }, { k: 'ev', label: 'Event', align: 'wrap' }, { k: 'place', label: 'Location' }, { k: 'sev', label: 'Risk', fmt: function (v) { return PV.chip(v, sk[v]); } }], events.slice(0, 5), { search: false })),
          PV.card('Accounts by risk', PV.hbar(['High', 'Medium', 'Low'].map(function (r) { return { l: r, v: users.filter(function (u) { return u.risk === r; }).length, c: r === 'High' ? 'var(--err)' : r === 'Medium' ? 'var(--warn)' : 'var(--ok)' }; })))));
    },
    identities: function (cx) {
      return PV.card('Identities', PV.table([{ k: 'name', label: 'Name' }, { k: 'dept', label: 'Department' }, { k: 'role', label: 'Role' }, { k: 'mfa', label: 'MFA', fmt: function (v) { return PV.chip(v, v === 'On' ? 'ok' : 'warn'); } }, { k: 'last', label: 'Last sign-in' }, { k: 'risk', label: 'Risk', fmt: function (v) { return PV.chip(v, sk[v]); } }, { k: 'status', label: 'Status' }], users, {
        placeholder: 'Search people', filters: [{ k: 'role', label: 'Role', options: Object.keys(roles) }, { k: 'status', label: 'Status', options: ['Active', 'Under review', 'Dormant', 'Disabled'] }],
        onRow: function (u) { var sel = h('select', { 'aria-label': 'Role' }); Object.keys(roles).forEach(function (r) { sel.appendChild(h('option', { value: r, selected: r === u.role }, r)); });
          cx.openPanel(u.name, h('div', { class: 'pv-grid' }, PV.kv([['Department', u.dept], ['Status', u.status], ['MFA', u.mfa], ['Last sign-in', u.last]]), h('label', { class: 'pv-form' }, h('span', null, 'Role'), sel), u.mfa === 'Off' ? PV.banner('warn', 'This account does not use multi-factor sign-in.') : null),
            [PV.btn('Save role', { kind: 'pri', on: function () { u.role = sel.value; cx.toast('Role updated and written to the audit trail', 'ok'); events.unshift({ id: 99, t: 'Now', user: 'Pieter van Wyk', ev: 'Role of ' + u.id + ' set to ' + u.role, ip: '196.25.xx.xx', place: 'Johannesburg, ZA', sev: 'Medium', note: 'Manual change' }); cx.closePanel(); cx.refresh(); } }), PV.btn(u.mfa === 'Off' ? 'Require MFA' : 'Disable account', { kind: u.mfa === 'Off' ? '' : 'dng', on: function () { if (u.mfa === 'Off') { u.mfa = 'On'; cx.toast('MFA required at next sign-in', 'ok'); } else { u.status = 'Disabled'; cx.toast('Account disabled'); } cx.closePanel(); cx.refresh(); } })]); } }));
    },
    roles: function (cx) {
      var tb = h('table', { class: 'pv-t' }), th = h('tr', null, h('th', null, 'Role'));
      perms.forEach(function (p) { th.appendChild(h('th', { class: 'r' }, p)); }); tb.appendChild(h('thead', null, th)); var body = h('tbody');
      Object.keys(roles).forEach(function (r) { var tr = h('tr', null, h('td', null, h('b', null, r))); roles[r].forEach(function (v, i) { var cb = h('input', { type: 'checkbox', checked: !!v, 'aria-label': r + ': ' + perms[i], onchange: function () { roles[r][i] = cb.checked ? 1 : 0; cx.toast(r + ': ' + perms[i] + (cb.checked ? ' granted' : ' removed'), 'ok'); if (i === 2 && cb.checked) cx.toast('Payment approval needs a second approver by policy', 'err'); } }); tr.appendChild(h('td', { class: 'r' }, cb)); }); body.appendChild(tr); });
      tb.appendChild(body); return h('div', { class: 'pv-grid' }, PV.banner('info', 'Changes are recorded in the audit trail. Payment approval always needs two people.'), PV.card('Role permissions', h('div', { class: 'pv-tw' }, tb)));
    },
    events: function () {
      return PV.card('Security events and audit trail', PV.table([{ k: 't', label: 'Time' }, { k: 'user', label: 'User' }, { k: 'ev', label: 'Event', align: 'wrap' }, { k: 'ip', label: 'Source' }, { k: 'place', label: 'Location' }, { k: 'sev', label: 'Risk', fmt: function (v) { return PV.chip(v, sk[v]); } }, { k: 'note', label: 'Note' }], events, { placeholder: 'Search events', filters: [{ k: 'sev', label: 'Risk', options: ['High', 'Medium', 'Low'] }] }));
    },
    incident: function (cx) {
      var i = S.inc, closed = i.status !== 'Open';
      return h('div', { class: 'pv-grid pv-g21' },
        h('div', { class: 'pv-grid' }, PV.card('INC-0087 \u00b7 Unusual sign-in', h('div', { class: 'pv-grid' }, PV.kv([['Account', 'Kagiso Dube (Procurement)'], ['Severity', PV.chip('High', 'err')], ['Status', PV.chip(i.status, closed ? 'ok' : 'warn')], ['Detected', 'Today 02:41']]), PV.timeline(i.tl))), closed ? PV.banner('ok', 'Incident closed. The response is in the audit trail.') : PV.banner('warn', 'Choose a response. Each action is logged with your name.')),
        PV.card('Response actions', h('div', { class: 'pv-grid' },
          PV.btn(i.sessions ? 'Revoke active sessions' : 'Sessions revoked', { disabled: !i.sessions || closed, icon: 'lock', on: function () { i.sessions = false; i.tl.push({ t: 'Now', title: 'Sessions revoked', text: 'By IT security', kind: 'ok' }); cx.toast('Active sessions revoked', 'ok'); cx.refresh(); } }),
          PV.btn(i.mfa ? 'MFA reset required' : 'Require MFA reset', { disabled: i.mfa || closed, icon: 'shield', on: function () { i.mfa = true; i.tl.push({ t: 'Now', title: 'MFA reset required', text: 'At next sign-in', kind: 'ok' }); cx.toast('MFA reset required', 'ok'); cx.refresh(); } }),
          PV.btn('Close incident', { kind: 'pri', disabled: closed || i.sessions || !i.mfa, on: function () { i.status = 'Closed'; i.tl.push({ t: 'Now', title: 'Incident closed', text: 'Account secured', kind: 'ok' }); cx.toast('Incident closed', 'ok'); cx.refresh(); } }),
          closed ? null : h('p', { class: 'sec-note' }, 'Closing needs sessions revoked and an MFA reset.'))));
    },
    reviews: function (cx) {
      var list = h('div', { class: 'pv-grid' }); var left = reviews.filter(function (r) { return !r.d; }).length;
      reviews.forEach(function (r) { list.appendChild(h('div', { class: 'pv-card sec-rv' }, h('div', null, h('b', null, r.user), h('p', null, r.access), h('small', null, 'Last sign-in ' + r.last)), r.d ? PV.chip(r.d === 'keep' ? 'Access kept' : 'Access revoked', r.d === 'keep' ? 'ok' : 'err') : h('div', { class: 'pv-row' }, PV.btn('Keep access', { on: function () { r.d = 'keep'; cx.toast('Access kept for ' + r.user, 'ok'); cx.refresh(); } }), PV.btn('Revoke', { kind: 'dng', on: function () { r.d = 'revoke'; cx.toast('Access revoked for ' + r.user); cx.refresh(); } })))); });
      return h('div', { class: 'pv-grid' }, PV.banner(left ? 'info' : 'ok', left ? left + ' of ' + reviews.length + ' reviews left for this quarter.' : 'Quarterly access review complete.'), list);
    }
  };
  PV.mount(document.getElementById('pv-root'), {
    brand: 'Mapengo Trust', mark: 'T', layout: 'side', theme: 'light', accent: '#34527a', env: 'Demonstration data', foot: 'Synthetic data for demonstration',
    user: { name: 'Pieter van Wyk', role: 'Security administrator' }, searchHint: 'Search people and events',
    nav: [{ group: 'Monitor' }, { id: 'overview', label: 'Security overview', title: 'Security overview', icon: 'shield' }, { id: 'events', label: 'Events and audit', title: 'Events and audit trail', icon: 'list' }, { id: 'incident', label: 'Investigations', title: 'Investigation', icon: 'alert', badge: '1' }, { group: 'Access' }, { id: 'identities', label: 'Identities', icon: 'users' }, { id: 'roles', label: 'Roles and permissions', icon: 'lock' }, { id: 'reviews', label: 'Access reviews', icon: 'check' }],
    views: views
  });
})();
