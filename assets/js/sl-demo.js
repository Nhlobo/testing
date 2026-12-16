(function () {
  var R = window.SalonRules; var box = document.getElementById('slBook'); if (!R || !box) return;
  function $(id) { return document.getElementById(id); }
  function money(n) { return 'R' + n.toLocaleString('en-ZA').replace(/ /g, ' '); }
  var S = [{ id: 'gp', name: 'Gel polish', minutes: 60, price: 320 }, { id: 'gx', name: 'Gel-X extensions', minutes: 120, price: 720 }, { id: 'na', name: 'Nail art, per hand', minutes: 30, price: 120 }, { id: 'wv', name: 'Weave install', minutes: 240, price: 1200 }];
  var st = { ids: ['gx'], day: '', who: 'a1' };
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  var d = new Date(); d.setDate(d.getDate() + 1); while (R.dayHours(iso(d)) === null) d.setDate(d.getDate() + 1); st.day = iso(d);
  function busy(a, day) { var n = 0, k = a + day; for (var i = 0; i < k.length; i++) n = (n * 31 + k.charCodeAt(i)) % 9973; var x = 540 + (n % 6) * 60, y = 660 + (n % 5) * 60; return [{ start: x, end: x + 90 }, { start: y + 120, end: y + 210 }]; }
  function render() {
    var sv = S.filter(function (s) { return st.ids.indexOf(s.id) >= 0; }), now = new Date();
    var sl = R.slots(st.day, sv, busy(st.who, st.day), { iso: iso(now), minutes: now.getHours() * 60 + now.getMinutes() });
    var sum = R.summary(sv, st.day, '');
    var h = '<div class="sl-ctl"><fieldset><legend>Treatments</legend>' + S.map(function (s) { return '<label><input type="checkbox" value="' + s.id + '"' + (st.ids.indexOf(s.id) >= 0 ? ' checked' : '') + '> ' + s.name + ' <small>' + s.minutes + ' min &middot; ' + money(s.price) + '</small></label>'; }).join('') + '</fieldset>';
    h += '<label class="sl-f">Artist<select id="slWho"><option value="a1"' + (st.who === 'a1' ? ' selected' : '') + '>Artist one</option><option value="a2"' + (st.who === 'a2' ? ' selected' : '') + '>Artist two</option><option value="a3"' + (st.who === 'a3' ? ' selected' : '') + '>Artist three</option></select></label>';
    h += '<label class="sl-f">Day<input type="date" id="slDay" value="' + st.day + '" min="' + iso(now) + '"></label></div>';
    h += '<div class="sl-out"><p class="sl-k">Available times</p><div class="sl-times">' + (sl.length ? sl.map(function (t) { return '<span>' + t + '</span>'; }).join('') : '<em>' + (!sv.length ? 'Choose a treatment.' : R.dayHours(st.day) === null ? 'Closed on Sundays.' : 'Fully booked for this artist.') + '</em>') + '</div>';
    h += '<dl class="sl-sum"><div><dt>Duration</dt><dd>' + (sum.minutes ? Math.floor(sum.minutes / 60) + 'h ' + (sum.minutes % 60) + 'm' : 'n/a') + '</dd></div><div><dt>Total</dt><dd>' + money(sum.total) + '</dd></div><div><dt>Deposit</dt><dd>' + money(sum.deposit) + '</dd></div><div><dt>Balance</dt><dd>' + money(sum.balance) + '</dd></div></dl></div>';
    box.innerHTML = h;
    box.querySelectorAll('input[type=checkbox]').forEach(function (c) { c.onchange = function () { var i = st.ids.indexOf(c.value); if (c.checked && i < 0) st.ids.push(c.value); if (!c.checked && i >= 0) st.ids.splice(i, 1); render(); }; });
    $('slWho').onchange = function (e) { st.who = e.target.value; render(); };
    $('slDay').onchange = function (e) { if (e.target.value) { st.day = e.target.value; render(); } };
  }
  render();
})();
