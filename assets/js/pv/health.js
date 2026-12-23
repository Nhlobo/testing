/* Mapengo Clinic Admin: healthcare administration preview. Synthetic patients only. Administrative workflows, no clinical decision support. */
(function () {
  var h = PV.h;
  var prac = [{ id: 'p1', name: 'Dr N. Sithole', role: 'General practitioner' }, { id: 'p2', name: 'Dr A. Pillay', role: 'General practitioner' }, { id: 'p3', name: 'Sr L. Jacobs', role: 'Nurse practitioner' }];
  var slots = ['08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30'];
  var pts = [
    { id: 'DEMO-0142', ini: 'T.M.', age: '35 to 44', sched: 'Medical aid', contact: 'WhatsApp', consent: 'Signed', docs: 'Complete', last: '2026-01-21' },
    { id: 'DEMO-0157', ini: 'S.N.', age: '25 to 34', sched: 'Private', contact: 'SMS', consent: 'Signed', docs: 'ID copy missing', last: '2026-01-30' },
    { id: 'DEMO-0163', ini: 'P.K.', age: '65 and over', sched: 'Medical aid', contact: 'Phone call', consent: 'Expired', docs: 'Complete', last: '2025-11-12' },
    { id: 'DEMO-0171', ini: 'L.D.', age: '0 to 12', sched: 'Medical aid', contact: 'WhatsApp (guardian)', consent: 'Guardian signature needed', docs: 'Complete', last: '2026-02-02' },
    { id: 'DEMO-0188', ini: 'R.V.', age: '45 to 54', sched: 'Private', contact: 'Email', consent: 'Signed', docs: 'Complete', last: '2026-01-08' }
  ];
  var appts = { 'p1-08:30': { pt: 'DEMO-0142', status: 'Booked', kind: 'Follow-up visit' }, 'p1-09:30': { pt: 'DEMO-0188', status: 'Checked in', kind: 'Administrative review' }, 'p2-09:00': { pt: 'DEMO-0157', status: 'Booked', kind: 'New visit' }, 'p2-10:30': { pt: 'DEMO-0171', status: 'Booked', kind: 'Child visit' }, 'p3-08:00': { pt: 'DEMO-0163', status: 'Booked', kind: 'Nurse visit' } };
  var refs = [
    { id: 'REF-310', pt: 'DEMO-0163', to: 'Orthopaedic clinic, Bloemfontein', status: 'Received', date: '2026-02-01' },
    { id: 'REF-309', pt: 'DEMO-0142', to: 'Physiotherapy, Pretoria East', status: 'Booked', date: '2026-01-29' },
    { id: 'REF-306', pt: 'DEMO-0188', to: 'Radiology practice, Centurion', status: 'Completed', date: '2026-01-20' }
  ];
  var comms = [{ t: 'Today 07:30', title: 'Reminder sent, DEMO-0142', text: 'WhatsApp, appointment 08:30', kind: 'ok' }, { t: 'Yesterday', title: 'Reminder failed, DEMO-0163', text: 'Phone call not answered. Retry scheduled.', kind: 'warn' }, { t: 'Yesterday', title: 'Consent form sent, DEMO-0171', text: 'Link to guardian by WhatsApp', kind: '' }];
  var roles = { Receptionist: { name: 'Zanele Mthembu', see: { sum: 1, visits: 1, docs: 1, consent: 1, notes: 0 } }, 'Nurse practitioner': { name: 'Sr L. Jacobs', see: { sum: 1, visits: 1, docs: 1, consent: 1, notes: 1 } }, 'Practice manager': { name: 'Ruth van Wyk', see: { sum: 1, visits: 1, docs: 1, consent: 1, notes: 0 } } };
  var S = { role: 'Receptionist', day: 'Tue 3 Feb 2026' };
  var K = { Signed: 'ok', Complete: 'ok', Expired: 'err', 'ID copy missing': 'warn', 'Guardian signature needed': 'warn', Booked: 'pa', 'Checked in': 'ok', Received: 'warn', Completed: 'ok' };
  function ch(v) { return PV.chip(v, K[v] || ''); }
  function pt(id) { return pts.filter(function (p) { return p.id === id; })[0]; }
  var views = {
    overview: function (cx) {
      var n = Object.keys(appts).length, ci = Object.keys(appts).filter(function (k) { return appts[k].status === 'Checked in'; }).length;
      var need = pts.filter(function (p) { return p.consent !== 'Signed' || p.docs !== 'Complete'; });
      var list = h('div', { class: 'pv-grid' });
      Object.keys(appts).sort(function (a, b) { return a.split('-')[1] < b.split('-')[1] ? -1 : 1; }).forEach(function (k) { var a = appts[k], t = k.split('-')[1], p = prac.filter(function (x) { return x.id === k.split('-')[0]; })[0]; list.appendChild(h('div', { class: 'hc-ap' }, h('b', null, t), h('div', null, h('span', null, a.pt + ' \u00b7 ' + a.kind), h('small', null, p.name)), ch(a.status))); });
      return h('div', { class: 'pv-grid' },
        h('div', { class: 'pv-grid pv-g4 k' }, PV.kpi('Appointments today', String(n), S.day), PV.kpi('Checked in', String(ci), 'Waiting room'), PV.kpi('Paperwork to resolve', String(need.length), 'Consent or documents', 'warn'), PV.kpi('Open referrals', String(refs.filter(function (r) { return r.status !== 'Completed'; }).length), 'Admin follow-up')),
        h('div', { class: 'pv-grid pv-g21' }, PV.card('Today\u2019s appointments', list), PV.card('Needs attention', h('div', { class: 'pv-grid' }, need.map(function (p) { return h('button', { type: 'button', class: 'hc-need', onclick: function () { cx.state.pt = p.id; cx.go('patients'); } }, h('b', null, p.id), h('span', null, p.consent !== 'Signed' ? 'Consent: ' + p.consent : 'Documents: ' + p.docs)); })))));
    },
    schedule: function (cx) {
      var g = h('div', { class: 'hc-grid', role: 'table', 'aria-label': 'Appointment schedule' });
      g.appendChild(h('div', { class: 'hc-h', role: 'columnheader' }, 'Time'));
      prac.forEach(function (p) { g.appendChild(h('div', { class: 'hc-h', role: 'columnheader' }, h('b', null, p.name), h('small', null, p.role))); });
      slots.forEach(function (t) {
        g.appendChild(h('div', { class: 'hc-t' }, t));
        prac.forEach(function (p) {
          var k = p.id + '-' + t, a = appts[k];
          g.appendChild(a ? h('button', { type: 'button', class: 'hc-s ' + (a.status === 'Checked in' ? 'in' : 'bk'), onclick: function () { manage(k, p, t); } }, h('b', null, a.pt), h('small', null, a.kind + ' \u00b7 ' + a.status))
            : h('button', { type: 'button', class: 'hc-s free', 'aria-label': 'Free slot ' + t + ' with ' + p.name, onclick: function () { book(k, p, t); } }, h('small', null, 'Free')));
        });
      });
      function book(k, p, t) {
        var sel = h('select', { id: 'hc-pt' }, pts.map(function (x) { return h('option', { value: x.id }, x.id + ' (' + x.ini + ')'); })), kind = h('select', { id: 'hc-kind' }, ['New visit', 'Follow-up visit', 'Child visit', 'Administrative review'].map(function (x) { return h('option', null, x); }));
        cx.openPanel('Book ' + t + ' with ' + p.name, h('div', { class: 'pv-form' }, h('label', null, 'Patient (synthetic)', sel), h('label', null, 'Appointment type', kind), PV.banner('info', 'A reminder is sent 24 hours before by the patient\u2019s preferred channel.')),
          [PV.btn('Confirm booking', { kind: 'pri', on: function () { var c = pt(sel.value); appts[k] = { pt: sel.value, status: 'Booked', kind: kind.value }; comms.unshift({ t: 'Just now', title: 'Reminder scheduled, ' + sel.value, text: c.contact + ', appointment ' + t, kind: '' }); cx.closePanel(); cx.refresh(); cx.toast('Booked ' + sel.value + ' at ' + t + (c.consent !== 'Signed' ? '. Consent needs attention.' : '.'), c.consent !== 'Signed' ? 'warn' : ''); } })]);
      }
      function manage(k, p, t) {
        var a = appts[k];
        cx.openPanel(a.pt + ' at ' + t, h('div', { class: 'pv-grid' }, PV.kv([['Practitioner', p.name], ['Type', a.kind], ['Status', ch(a.status)], ['Consent', ch(pt(a.pt).consent)]]), pt(a.pt).consent !== 'Signed' ? PV.banner('warn', 'Consent is not current. Resolve it before the visit.') : null),
          [a.status === 'Booked' ? PV.btn('Check in', { kind: 'pri', on: function () { a.status = 'Checked in'; cx.closePanel(); cx.refresh(); cx.toast(a.pt + ' checked in'); } }) : null, PV.btn('Cancel appointment', { kind: 'dng', on: function () { delete appts[k]; cx.closePanel(); cx.refresh(); cx.toast('Appointment cancelled. The slot is free again.', 'warn'); } })]);
      }
      return h('div', { class: 'pv-grid' }, PV.card(S.day, g, h('span', { class: 'sec-note' }, 'Select a free slot to book. Select a booking to manage it.')));
    },
    patients: function (cx) {
      var role = roles[S.role];
      return h('div', { class: 'pv-grid' }, PV.banner('info', 'Viewing as ' + S.role + '. Visible record sections depend on role. Change the role under Access.'),
        PV.card('Patients (synthetic identities)', PV.table([{ k: 'id', label: 'Patient ID' }, { k: 'ini', label: 'Initials' }, { k: 'age', label: 'Age band' }, { k: 'sched', label: 'Funding' }, { k: 'contact', label: 'Preferred contact' }, { k: 'consent', label: 'Consent', fmt: ch }, { k: 'last', label: 'Last visit' }], pts, { placeholder: 'Search by patient ID', selected: cx.state.pt, onRow: function (p) { openRec(p, 'sum'); } })));
      function openRec(p, tab) {
        var s = role.see, items = [{ id: 'sum', label: 'Summary' }, { id: 'visits', label: 'Visits' }, { id: 'docs', label: 'Documents' }, { id: 'consent', label: 'Consent' }, { id: 'notes', label: 'Restricted notes' }];
        var wrap = h('div', { class: 'pv-grid' });
        function draw(t) {
          wrap.innerHTML = ''; wrap.appendChild(PV.tabs(items, t, draw));
          var b = h('div', { class: 'pv-grid' });
          if (t === 'sum') b.appendChild(PV.kv([['Patient ID', p.id], ['Initials', p.ini], ['Age band', p.age], ['Funding', p.sched], ['Preferred contact', p.contact]]));
          if (t === 'visits') b.appendChild(PV.timeline([{ t: p.last, title: 'Visit completed', text: 'Account created and filed', kind: 'ok' }, { t: '2025-10-02', title: 'Visit completed', text: 'Administrative record only', kind: 'ok' }]));
          if (t === 'docs') b.appendChild(PV.kv([['Identification', p.docs === 'Complete' ? ch('Complete') : ch(p.docs)], ['Medical aid card', 'On file'], ['Registration form', 'On file']]));
          if (t === 'consent') { b.appendChild(PV.kv([['Consent to treatment and data processing', ch(p.consent)], ['Basis', 'Consent recorded under POPIA']])); if (p.consent !== 'Signed') b.appendChild(PV.btn('Send consent request', { kind: 'pri', on: function () { comms.unshift({ t: 'Just now', title: 'Consent request sent, ' + p.id, text: p.contact, kind: '' }); cx.toast('Consent request sent to ' + p.id + ' by ' + p.contact); } })); }
          if (t === 'notes') b.appendChild(s.notes ? PV.banner('info', 'Clinical notes are kept in the clinic\u2019s own clinical system. This demonstration holds no clinical content.') : PV.banner('warn', 'Restricted. The ' + S.role + ' role cannot open this section, and the attempt is logged.'));
          wrap.appendChild(b);
        }
        draw(tab); cx.openPanel(p.id + ' (' + p.ini + ')', wrap);
      }
    },
    staff: function (cx) {
      var c = {}; Object.keys(appts).forEach(function (k) { var id = k.split('-')[0]; c[id] = (c[id] || 0) + 1; });
      return PV.card('Practitioner schedules', PV.table([{ k: 'name', label: 'Practitioner', fmt: function (v) { return h('b', null, v); } }, { k: 'role', label: 'Role' }, { k: 'hours', label: 'Hours today' }, { k: 'n', label: 'Booked', align: 'r' }, { k: 'free', label: 'Free slots', align: 'r' }], prac.map(function (p) { return { id: p.id, name: p.name, role: p.role, hours: '08:00 to 12:00', n: c[p.id] || 0, free: slots.length - (c[p.id] || 0) }; }), { search: false, onRow: function () { cx.go('schedule'); } }));
    },
    referrals: function (cx) {
      var steps = ['Received', 'Booked', 'Completed'];
      return PV.card('Referrals and administrative workflow', PV.table([{ k: 'id', label: 'Referral' }, { k: 'pt', label: 'Patient' }, { k: 'to', label: 'Referred to' }, { k: 'date', label: 'Received' }, { k: 'status', label: 'Status', fmt: ch }], refs, { search: false, onRow: function (r) {
        var i = steps.indexOf(r.status);
        cx.openPanel(r.id, h('div', { class: 'pv-grid' }, PV.kv([['Patient', r.pt], ['Referred to', r.to], ['Received', r.date]]), PV.timeline(steps.map(function (s, j) { return { t: j <= i ? 'Done' : 'To do', title: s, kind: j <= i ? 'ok' : '' }; }))), i < 2 ? [PV.btn('Mark as ' + steps[i + 1].toLowerCase(), { kind: 'pri', on: function () { r.status = steps[i + 1]; cx.closePanel(); cx.refresh(); cx.toast(r.id + ' is now ' + r.status.toLowerCase()); } })] : null);
      } }));
    },
    comms: function (cx) {
      return h('div', { class: 'pv-grid pv-g12' }, PV.card('Communication history', PV.timeline(comms)),
        PV.card('Reminders for tomorrow', h('div', { class: 'pv-grid' }, h('p', null, 'Send a reminder to every patient booked for tomorrow, using each patient\u2019s preferred channel.'), PV.btn('Send reminders now', { kind: 'pri', icon: 'bell', on: function () { comms.unshift({ t: 'Just now', title: 'Batch of 5 reminders queued', text: 'WhatsApp, SMS, email and phone call', kind: 'ok' }); cx.refresh(); cx.toast('5 reminders queued'); } }), h('p', { class: 'sec-note' }, 'Messages contain the time and practice name only. No health information is sent.'))));
    },
    access: function (cx) {
      var sel = h('select', { 'aria-label': 'Preview role', onchange: function () { S.role = sel.value; cx.refresh(); cx.toast('Now previewing as ' + S.role); } }, Object.keys(roles).map(function (r) { return h('option', { selected: r === S.role }, r); }));
      var rows = Object.keys(roles).map(function (r) { var s = roles[r].see; return { role: r, sum: s.sum ? 'Yes' : 'No', visits: s.visits ? 'Yes' : 'No', docs: s.docs ? 'Yes' : 'No', consent: s.consent ? 'Yes' : 'No', notes: s.notes ? 'Yes' : 'Restricted' }; });
      var y = function (v) { return PV.chip(v, v === 'Yes' ? 'ok' : 'warn'); };
      return h('div', { class: 'pv-grid' }, PV.card('Preview as role', h('div', { class: 'pv-row' }, h('label', null, 'Role '), sel, h('span', { class: 'sec-note' }, 'Open Patients to see what this role can open.'))),
        PV.card('Role-based access to patient records', PV.table([{ k: 'role', label: 'Role' }, { k: 'sum', label: 'Summary', fmt: y }, { k: 'visits', label: 'Visits', fmt: y }, { k: 'docs', label: 'Documents', fmt: y }, { k: 'consent', label: 'Consent', fmt: y }, { k: 'notes', label: 'Restricted notes', fmt: y }], rows, { search: false })));
    }
  };
  PV.mount(document.getElementById('pv-root'), {
    brand: 'Mapengo Clinic', mark: 'C', accent: '#12797f', theme: 'light', layout: 'side', env: 'Synthetic patients',
    user: { name: 'Zanele Mthembu', role: 'Front desk' }, searchHint: 'Search by patient ID', notice: 'No patient information is real in this demonstration.',
    foot: 'Fictional practice. All patients are synthetic.',
    onSearch: function (q, cx) { cx.go('patients'); },
    nav: [{ group: 'Front desk' }, { id: 'overview', label: 'Today', icon: 'home', title: 'Practice today' }, { id: 'schedule', label: 'Schedule', icon: 'calendar' }, { id: 'patients', label: 'Patients', icon: 'users' }, { group: 'Practice' }, { id: 'staff', label: 'Practitioners', icon: 'user' }, { id: 'referrals', label: 'Referrals', icon: 'link' }, { id: 'comms', label: 'Reminders', icon: 'bell', title: 'Reminders and communication' }, { id: 'access', label: 'Access', icon: 'lock', title: 'Role-based access' }],
    views: views
  });
})();
