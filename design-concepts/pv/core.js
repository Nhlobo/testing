/* Mapengo product preview core. Builds interactive, synthetic-data application shells.
   No dependencies. Each product is a module in assets/js/pv/<slug>.js that calls PV.mount(). */
(function (g) {
  'use strict';
  var PV = g.PV = {};
  var I = {
    home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10', doc: 'M7 3h8l4 4v14H7zM15 3v4h4M10 12h6M10 16h6', inbox: 'M3 13l3-8h12l3 8v6H3zM3 13h5l1 3h6l1-3h5', flow: 'M4 5h6v5H4zM14 14h6v5h-6zM7 10v4a2 2 0 002 2h5', shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z', user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0', users: 'M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2 20a7 7 0 0114 0M16 4a3.5 3.5 0 010 7M18 14a6 6 0 013 6', chart: 'M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6', box: 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10', truck: 'M2 6h11v10H2zM13 9h5l3 3v4h-8M6 19a2 2 0 100-4 2 2 0 000 4zM17 19a2 2 0 100-4 2 2 0 000 4z', wrench: 'M14 6a4 4 0 005 5l-9 9a2.5 2.5 0 01-4-4l9-9zM14 6a4 4 0 00-1-3l-2 2 1 2 2 1z', bell: 'M6 16V11a6 6 0 0112 0v5l2 2H4zM10 21h4', search: 'M11 18a7 7 0 100-14 7 7 0 000 14zM21 21l-5-5', settings: 'M12 15a3 3 0 100-6 3 3 0 000 6zM19 12l2-1-2-4-2 1-2-1-1-2H9L8 7 6 8 4 7 2 11l2 1v2l-2 1 2 4 2-1 2 1 1 2h4l1-2 2-1 2 1 2-4-2-1z', card: 'M3 6h18v12H3zM3 10h18M7 15h4', calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', heart: 'M12 20s-8-5-8-11a4.5 4.5 0 018-2.5A4.5 4.5 0 0120 9c0 6-8 11-8 11z', sprout: 'M12 21v-9M12 12c0-4-3-6-7-6 0 4 2 6 7 6zM12 14c0-3 2-5 6-5 0 4-2 5-6 5z', bolt: 'M13 2L4 14h7l-1 8 9-12h-7z', map: 'M9 4l-6 2v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14', lock: 'M6 11h12v9H6zM8 11V8a4 4 0 018 0v3', clock: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2', check: 'M5 12l5 5 9-10', alert: 'M12 3l10 18H2zM12 10v5M12 18v.5', download: 'M12 4v11M7 11l5 5 5-5M5 20h14', filter: 'M3 5h18l-7 8v6l-4-2v-4z', plus: 'M12 5v14M5 12h14', x: 'M6 6l12 12M18 6L6 18', list: 'M8 6h12M8 12h12M8 18h12M4 6h.5M4 12h.5M4 18h.5', refresh: 'M20 12a8 8 0 10-2.3 5.7M20 5v5h-5', link: 'M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3A4 4 0 0011 18.7l1-1', eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z', menu: 'M4 7h16M4 12h16M4 17h16', chev: 'M9 6l6 6-6 6', droplet: 'M12 3s6 7 6 11a6 6 0 01-12 0c0-4 6-11 6-11z', factory: 'M3 21V9l6 4V9l6 4V5h6v16z', pin: 'M12 21s7-6 7-12a7 7 0 10-14 0c0 6 7 12 7 12zM12 11a2 2 0 100-4 2 2 0 000 4z'
  };
  PV.h = function (tag, a) {
    var e = document.createElement(tag); if (tag === 'h3') e.setAttribute('aria-level', '2');
    if (a) for (var k in a) { var v = a[k]; if (v == null || v === false) continue; if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else if (k === 'style') e.style.cssText = v; else e.setAttribute(k, v === true ? '' : v); }
    for (var i = 2; i < arguments.length; i++) add(e, arguments[i]);
    return e;
  };
  function add(e, c) { if (c == null || c === false) return; if (Array.isArray(c)) c.forEach(function (x) { add(e, x); }); else e.appendChild(c.nodeType ? c : document.createTextNode(c)); }
  var h = PV.h;
  PV.icon = function (n, s) { var sp = h('span', { class: 'pv-i', 'aria-hidden': 'true' }); sp.innerHTML = '<svg viewBox="0 0 24 24" width="' + (s || 18) + '" height="' + (s || 18) + '" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="' + (I[n] || I.doc) + '"/></svg>'; return sp; };
  PV.chip = function (t, k) { return h('span', { class: 'pv-chip ' + (k || '') }, t); };
  PV.zar = function (n, d) { var s = Math.abs(n).toFixed(d == null ? 0 : d).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0'); return (n < 0 ? '-' : '') + 'R\u00a0' + s; };
  PV.num = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0'); };
  PV.btn = function (label, o) { o = o || {}; return h('button', { type: 'button', class: 'pv-btn ' + (o.kind || ''), onclick: o.on, disabled: o.disabled, title: o.title }, o.icon ? PV.icon(o.icon, 15) : null, label); };
  PV.kv = function (rows) { var d = h('dl', { class: 'pv-kv' }); rows.forEach(function (r) { d.appendChild(h('div', null, h('dt', null, r[0]), h('dd', null, r[1]))); }); return d; };
  PV.card = function (title, body, right) { return h('section', { class: 'pv-card' }, (title || right) ? h('header', null, h('h3', null, title), right || null) : null, body); };
  PV.kpi = function (label, value, note, kind) { return h('div', { class: 'pv-kpi ' + (kind || '') }, h('small', null, label), h('b', null, value), note ? h('span', null, note) : null); };
  PV.banner = function (kind, msg) { return h('div', { class: 'pv-banner ' + kind, role: kind === 'err' ? 'alert' : 'status' }, msg); };
  PV.empty = function (t, s) { return h('div', { class: 'pv-empty' }, h('b', null, t), s ? h('span', null, s) : null); };
  PV.skeleton = function (n) { var d = h('div', { class: 'pv-skel', 'aria-busy': 'true', 'aria-label': 'Loading' }); for (var i = 0; i < (n || 5); i++) d.appendChild(h('i', { style: 'width:' + (95 - i * 9) + '%' })); return d; };
  PV.tabs = function (items, active, on) { var w = h('div', { class: 'pv-tabs', role: 'tablist' }); items.forEach(function (t) { var b = h('button', { type: 'button', role: 'tab', 'aria-selected': t.id === active ? 'true' : 'false', onclick: function () { on(t.id); } }, t.label); w.appendChild(b); }); return w; };
  PV.timeline = function (items) { var o = h('ol', { class: 'pv-tl' }); items.forEach(function (x) { o.appendChild(h('li', { class: x.kind || '' }, h('time', null, x.t), h('div', null, h('b', null, x.title), x.text ? h('span', null, x.text) : null))); }); return o; };
  /* Sortable, searchable, filterable table */
  PV.table = function (cols, rows, o) {
    o = o || {}; var st = { q: '', sort: o.sort || null, dir: 1, f: {}, sel: o.selected || null };
    var wrap = h('div', { class: 'pv-tablewrap' }), bar = h('div', { class: 'pv-tbar' }), tw = h('div', { class: 'pv-tw' }), foot = h('div', { class: 'pv-tfoot' });
    if (o.search !== false) { var inp = h('input', { type: 'search', placeholder: o.placeholder || 'Search', 'aria-label': 'Search table', oninput: function () { st.q = inp.value.toLowerCase(); draw(); } }); bar.appendChild(h('label', { class: 'pv-s' }, PV.icon('search', 15), inp)); }
    (o.filters || []).forEach(function (f) { var s = h('select', { 'aria-label': f.label, onchange: function () { st.f[f.k] = s.value; draw(); } }, h('option', { value: '' }, f.label + ': all')); f.options.forEach(function (x) { s.appendChild(h('option', { value: x }, x)); }); bar.appendChild(s); });
    if (o.actions) bar.appendChild(h('div', { class: 'pv-ta' }, o.actions));
    if (bar.childNodes.length) wrap.appendChild(bar); wrap.appendChild(tw); wrap.appendChild(foot);
    function draw() {
      var list = rows.filter(function (r) {
        for (var k in st.f) if (st.f[k] && String(r[k]) !== st.f[k]) return false;
        return !st.q || JSON.stringify(r).toLowerCase().indexOf(st.q) > -1;
      });
      if (st.sort) { var c = cols.filter(function (x) { return x.k === st.sort; })[0]; list.sort(function (a, b) { var x = a[st.sort], y = b[st.sort]; return (x > y ? 1 : x < y ? -1 : 0) * st.dir; }); }
      tw.innerHTML = '';
      var t = h('table', { class: 'pv-t' }), thead = h('thead'), tr = h('tr');
      cols.forEach(function (c) { var th = h('th', { scope: 'col', class: c.align || '', 'aria-sort': st.sort === c.k ? (st.dir > 0 ? 'ascending' : 'descending') : 'none' }); if (c.sort === false) th.textContent = c.label; else th.appendChild(h('button', { type: 'button', onclick: function () { st.dir = st.sort === c.k ? -st.dir : 1; st.sort = c.k; draw(); } }, c.label, st.sort === c.k ? (st.dir > 0 ? ' \u2191' : ' \u2193') : '')); tr.appendChild(th); });
      thead.appendChild(tr); t.appendChild(thead);
      var tb = h('tbody');
      list.forEach(function (r) {
        var row = h('tr', { class: (o.onRow ? 'click ' : '') + (st.sel != null && r.id === st.sel ? 'sel' : ''), tabindex: o.onRow ? '0' : null, onclick: o.onRow ? function () { st.sel = r.id; o.onRow(r); draw(); } : null, onkeydown: o.onRow ? function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); st.sel = r.id; o.onRow(r); draw(); } } : null });
        cols.forEach(function (c) { var v = c.fmt ? c.fmt(r[c.k], r) : r[c.k]; row.appendChild(h('td', { class: c.align || '' }, v)); });
        tb.appendChild(row);
      });
      t.appendChild(tb); tw.appendChild(t);
      if (!list.length) tw.appendChild(PV.empty('No matching records', 'Clear the search or filters to see everything.'));
      foot.textContent = list.length + ' of ' + rows.length + ' records \u00b7 demonstration data';
    }
    draw(); wrap.refresh = draw; return wrap;
  };
  /* SVG line chart with axes, legend and units */
  PV.line = function (o) {
    var W = 560, H = o.h || 200, pl = 46, pr = 12, pt = 12, pb = 28, all = [];
    o.series.forEach(function (s) { s.v.forEach(function (x) { if (x != null) all.push(x); }); });
    var mx = Math.max.apply(null, all) * 1.08, mn = 0, n = o.x.length;
    var X = function (i) { return pl + i * (W - pl - pr) / (n - 1); }, Y = function (v) { return pt + (H - pt - pb) * (1 - (v - mn) / (mx - mn)); };
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + (o.label || 'Chart') + '" class="pv-chart">';
    for (var t = 0; t <= 4; t++) { var v = mn + (mx - mn) * t / 4, y = Y(v); s += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y + '" y2="' + y + '" class="gl"/><text x="' + (pl - 6) + '" y="' + (y + 4) + '" text-anchor="end">' + (o.yfmt ? o.yfmt(v) : Math.round(v)) + '</text>'; }
    o.x.forEach(function (l, i) { if (n <= 8 || i % Math.ceil(n / 8) === 0) s += '<text x="' + X(i) + '" y="' + (H - 8) + '" text-anchor="middle">' + l + '</text>'; });
    o.series.forEach(function (se, k) {
      var d = '', pen = false; se.v.forEach(function (x, i) { if (x == null) { pen = false; return; } d += (pen ? 'L' : 'M') + X(i) + ' ' + Y(x); pen = true; });
      s += '<path d="' + d + '" fill="none" stroke="' + se.c + '" stroke-width="2.2"' + (se.dash ? ' stroke-dasharray="6 5"' : '') + '/>';
    });
    s += '</svg>';
    var w = h('figure', { class: 'pv-fig' }); w.innerHTML = s;
    var lg = h('figcaption', { class: 'pv-lg' }); o.series.forEach(function (se) { lg.appendChild(h('span', null, h('i', { style: 'background:' + se.c + (se.dash ? ';opacity:.6' : '') }), se.name)); });
    if (o.unit) lg.appendChild(h('em', null, o.unit)); w.appendChild(lg); return w;
  };
  PV.hbar = function (rows, o) { o = o || {}; var mx = Math.max.apply(null, rows.map(function (r) { return r.v; })); var w = h('div', { class: 'pv-hb' }); rows.forEach(function (r) { w.appendChild(h('div', null, h('span', null, r.l), h('div', { class: 'tr' }, h('i', { style: 'width:' + (r.v / mx * 100) + '%;' + (r.c ? 'background:' + r.c : '') })), h('b', null, o.fmt ? o.fmt(r.v) : r.v))); }); return w; };
  PV.toast = function (root, msg, kind) { var lv = root.querySelector('.pv-live'); if (!lv) { lv = h('div', { class: 'pv-live', 'aria-live': 'polite', 'aria-atomic': 'true' }); root.appendChild(lv); } lv.setAttribute('aria-live', kind === 'err' ? 'assertive' : 'polite'); lv.textContent = ''; setTimeout(function () { lv.textContent = msg; }, 60); var t = h('div', { class: 'pv-toast ' + (kind || ''), 'aria-hidden': 'true' }, msg); root.appendChild(t); setTimeout(function () { t.classList.add('out'); setTimeout(function () { t.remove(); }, 300); }, 2600); };
  /* Application shell */
  PV.mount = function (root, cfg) {
    var X = PV.ext && PV.ext.pending; if (X) { PV.ext.pending = null; cfg.nav = (X.nav || []).concat(cfg.nav.filter(function (n) { return !X.drop || X.drop.indexOf(n.id) < 0; })); for (var vk in X.views) cfg.views[vk] = X.views[vk]; cfg.redirect = X.redirect || {}; ['start', 'bleed', 'layout', 'theme', 'accent', 'brand', 'mark', 'edition', 'user', 'env', 'foot', 'searchHint'].forEach(function (k) { if (X[k] != null) cfg[k] = X[k]; }); }
    var view = new URLSearchParams(location.search).get('view') || cfg.start || cfg.nav[0].id; if (!cfg.views[view]) view = cfg.nav[0].id;
    root.classList.add('pv'); root.setAttribute('data-layout', cfg.layout || 'side'); root.setAttribute('data-theme', cfg.theme || 'light'); root.style.setProperty('--pa', cfg.accent); if (cfg.ink) root.style.setProperty('--pa-ink', cfg.ink);
    var side = h('nav', { class: 'pv-nav', 'aria-label': cfg.brand + ' navigation' }), main = h('div', { class: 'pv-main' }), body = h('main', { class: 'pv-body', tabindex: '-1' }), title = h('h1', { class: 'pv-title' });
    var panel = h('aside', { class: 'pv-panel', 'aria-hidden': 'true' }), ctx = {};
    var brand = h('div', { class: 'pv-brand' }, h('span', { class: 'pv-logo' }, cfg.mark || cfg.brand[0]), h('b', null, cfg.brand), cfg.edition ? h('small', null, cfg.edition) : null);
    var links = h('div', { class: 'pv-links' });
    (cfg.nav).forEach(function (n) {
      if (n.group) { links.appendChild(h('span', { class: 'pv-grp' }, n.group)); return; }
      var a = h('button', { type: 'button', class: 'pv-link', 'aria-label': n.label, title: n.title || n.label, 'data-id': n.id, onclick: function () { go(n.id); } }, PV.icon(n.icon || 'doc'), h('span', null, n.label), n.badge ? h('em', null, n.badge) : null);
      links.appendChild(a);
    });
    side.appendChild(brand); side.appendChild(links); if (cfg.foot) side.appendChild(h('div', { class: 'pv-sfoot' }, cfg.foot));
    var q = h('input', { type: 'search', placeholder: cfg.searchHint || 'Search', 'aria-label': 'Search', onkeydown: function (e) { if (e.key === 'Enter' && cfg.onSearch) cfg.onSearch(q.value, ctx); } });
    var top = h('header', { class: 'pv-top' }, title, h('label', { class: 'pv-s' }, PV.icon('search', 15), q),
      cfg.env ? h('span', { class: 'pv-env' }, cfg.env) : null,
      h('button', { type: 'button', class: 'pv-ib', 'aria-label': 'Notifications', onclick: function () { PV.toast(root, cfg.notice || 'No new notifications in this demonstration.'); } }, PV.icon('bell')),
      h('span', { class: 'pv-user', title: cfg.user.role }, h('i', null, cfg.user.name.split(' ').map(function (p) { return p[0]; }).join('')), h('span', null, h('b', null, cfg.user.name), h('small', null, cfg.user.role))));
    main.appendChild(top); main.appendChild(body);
    root.appendChild(side); root.appendChild(main); root.appendChild(panel);
    var cur = null;
    function go(id, quick) {
      if (cfg.redirect && cfg.redirect[id]) id = cfg.redirect[id];
      cur = id; var n = cfg.nav.filter(function (x) { return x.id === id; })[0]; title.textContent = n.title || n.label;
      [].forEach.call(links.children, function (b) { b.classList.toggle('on', b.getAttribute('data-id') === id); if (b.getAttribute('data-id') === id) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
      ctx.closePanel(); body.classList.toggle('bleed', !!(cfg.bleed && cfg.bleed.indexOf(id) > -1)); body.innerHTML = ''; body.appendChild(PV.skeleton(6)); body.setAttribute('aria-busy', 'true');
      var run = function () { body.innerHTML = ''; var out; try { out = cfg.views[id](ctx); } catch (err) { if (window.console) console.error(err); out = PV.banner('err', 'This view could not be displayed.'); } body.appendChild(out); body.removeAttribute('aria-busy'); };
      if (quick) run(); else setTimeout(run, 160);
    }
    ctx.root = root; ctx.go = go; ctx.toast = function (m, k) { PV.toast(root, m, k); }; ctx.state = cfg.state || {};
    ctx.refresh = function () { go(cur, true); };
    ctx.openPanel = function (t, node, actions) { panel.innerHTML = ''; panel.appendChild(h('header', null, h('h3', null, t), h('button', { type: 'button', class: 'pv-ib', 'aria-label': 'Close panel', onclick: ctx.closePanel }, PV.icon('x')))); panel.appendChild(h('div', { class: 'pv-pb' }, node)); if (actions) panel.appendChild(h('footer', null, actions)); panel.classList.add('open'); panel.setAttribute('aria-hidden', 'false'); };
    ctx.closePanel = function () { panel.classList.remove('open'); panel.setAttribute('aria-hidden', 'true'); };
    go(view, true);
  };
})(window);
