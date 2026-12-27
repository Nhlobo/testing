(function () {
  var R = window.SalonRules;
  var SERVICES = [
    { id: 'cm', cat: 'Nails', name: 'Classic manicure', note: 'Shape, cuticle care, polish', minutes: 45, price: 250 },
    { id: 'gp', cat: 'Nails', name: 'Gel polish', note: 'Long-wear colour, glass finish', minutes: 60, price: 320 },
    { id: 'gx', cat: 'Nails', name: 'Gel-X extensions', note: 'Any shape, any length', minutes: 120, price: 720 },
    { id: 'as', cat: 'Nails', name: 'Acrylic full set', note: 'Sculpted, with colour or French', minutes: 120, price: 650 },
    { id: 'if', cat: 'Nails', name: 'Infill', note: 'Maintain your set', minutes: 90, price: 420 },
    { id: 'na', cat: 'Nails', name: 'Nail art, per hand', note: 'Chrome, marble, crystals', minutes: 30, price: 120 },
    { id: 'pd', cat: 'Pedicure', name: 'Spa pedicure', note: 'Soak, scrub, massage, polish', minutes: 75, price: 380 },
    { id: 'gpd', cat: 'Pedicure', name: 'Gel pedicure', note: 'Spa pedicure with gel colour', minutes: 90, price: 460 },
    { id: 'bd', cat: 'Hair', name: 'Blow-dry and style', note: 'Wash, blow-dry, finish', minutes: 60, price: 300 },
    { id: 'sp', cat: 'Hair', name: 'Silk press', note: 'Smooth, bouncy, healthy', minutes: 120, price: 650 },
    { id: 'wv', cat: 'Hair', name: 'Weave install', note: 'Closure or frontal, sewn flat', minutes: 240, price: 1200 },
    { id: 'br', cat: 'Hair', name: 'Braids', note: 'Knotless, cornrows, twists', minutes: 300, price: 1100 },
    { id: 'll', cat: 'Lashes & brows', name: 'Lash lift', note: 'Curl and tint', minutes: 60, price: 450 },
    { id: 'bt', cat: 'Lashes & brows', name: 'Brow shape and tint', note: 'Mapped to your face', minutes: 45, price: 260 }
  ];
  var TEAM = [
    { id: 'a1', name: 'Amara', role: 'Nail artist', line: 'Chrome, marble and sculpted sets. Likes a clean line.' },
    { id: 'a2', name: 'Naledi', role: 'Hair artist', line: 'Weaves, silk press and braids, installed flat and light.' },
    { id: 'a3', name: 'Zinhle', role: 'Lash and brow artist', line: 'Soft, natural definition that grows out well.' }
  ];
  var SHADES = [['Clay', '#B4694F', 'warm terracotta'], ['Fig', '#4B2E3B', 'deep plum'], ['Sage', '#7C8D72', 'grey green'], ['Oat', '#E3D3BD', 'milky neutral'], ['Rosewater', '#E8BDB0', 'sheer pink'], ['Ink', '#1E2430', 'blue black']];
  var CATS = [['Nails', 'Sculpted, gel and chrome, finished by hand.'], ['Pedicure', 'A slow, restoring ritual from the knee down.'], ['Hair', 'Installed with care, never rushed.'], ['Lashes & brows', 'Soft definition that lasts.']];
  function $(id) { return document.getElementById(id); }
  function money(n) { return 'R' + n.toLocaleString('en-ZA'); }
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // hero photograph slot: shows a labelled placeholder until photos/hero.jpg exists
  (function () {
    var f = document.querySelector('.ph'); if (!f) return;
    var img = new Image(); img.alt = 'Finished nails in natural light'; img.decoding = 'async';
    img.onload = function () { f.appendChild(img); };
    img.onerror = function () { f.setAttribute('role', 'img'); f.setAttribute('aria-label', f.getAttribute('data-label') + ' (photograph to be added)'); var n = el('span', 'ph-note', 'Photograph to be added'); f.appendChild(n); };
    img.src = f.getAttribute('data-src');
  })();

  var sw = $('swatches');
  SHADES.forEach(function (s) { sw.appendChild(el('li', 'sw', '<i style="background:' + s[1] + '"></i><b>' + s[0] + '</b><span>' + s[2] + '</span>')); });

  var state = { ids: [], who: 'a1', day: '', time: '' };
  var rows = $('rows');
  CATS.forEach(function (c) {
    var g = el('div', 'group', '<h3>' + c[0] + '</h3><p class="gi">' + c[1] + '</p>');
    SERVICES.filter(function (s) { return s.cat === c[0]; }).forEach(function (s) {
      var it = el('div', 'item', '<div class="nm"><b>' + s.name + '</b><span class="dots" aria-hidden="true"></span></div><div class="p">' + money(s.price) + '</div><div class="d">' + s.note + ' &middot; ' + s.minutes + ' min</div>');
      var b = el('button', 'add', 'Add to booking'); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.setAttribute('data-id', s.id); b.setAttribute('aria-label', 'Add ' + s.name + ' to booking');
      b.onclick = function () { toggle(s.id); };
      it.appendChild(b); g.appendChild(it);
    });
    rows.appendChild(g);
  });

  var pick = $('pick');
  SERVICES.forEach(function (s) {
    var l = el('label', 'chip', '<input type="checkbox" value="' + s.id + '"><span>' + s.name + ' <small>' + s.minutes + ' min &middot; ' + money(s.price) + '</small></span>');
    l.querySelector('input').onchange = function () { toggle(s.id, l.querySelector('input').checked); };
    pick.appendChild(l);
  });
  function toggle(id, force) {
    var i = state.ids.indexOf(id), on = force === undefined ? i < 0 : force;
    if (on && i < 0) state.ids.push(id); if (!on && i >= 0) state.ids.splice(i, 1);
    state.time = ''; render();
  }
  var ar = $('artists');
  TEAM.forEach(function (t, n) {
    var l = el('label', 'chip', '<input type="radio" name="artist" value="' + t.id + '"' + (n === 0 ? ' checked' : '') + '><span><b>' + t.name + '</b><small>' + t.role + '</small></span>');
    l.querySelector('input').onchange = function () { state.who = t.id; state.time = ''; render(); };
    ar.appendChild(l);
  });
  var pp = $('people'); TEAM.forEach(function (t, n) { pp.appendChild(el('div', 'person p' + (n + 1), '<div class="portrait" aria-hidden="true">' + t.name[0] + '</div><h3>' + t.name + '</h3><p class="r">' + t.role + '</p><p>' + t.line + '</p>')); });

  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  var DAYS = []; (function () { var d = new Date(); for (var i = 0; i < 14; i++) { DAYS.push(iso(d)); d.setDate(d.getDate() + 1); } })();
  function dlabel(s) { return new Date(s + 'T12:00:00').toLocaleDateString('en-ZA', { weekday: 'long', day: 'numeric', month: 'long' }); }
  state.day = DAYS.filter(function (s) { return R.dayHours(s) !== null; })[1] || DAYS[1];
  var dayBox = $('days');
  DAYS.forEach(function (s) {
    var d = new Date(s + 'T12:00:00'), closed = R.dayHours(s) === null;
    var b = el('button', 'day', '<small>' + d.toLocaleDateString('en-ZA', { weekday: 'short' }) + '</small><b>' + d.getDate() + '</b><small>' + d.toLocaleDateString('en-ZA', { month: 'short' }) + '</small>');
    b.type = 'button'; b.setAttribute('data-d', s); b.setAttribute('aria-label', dlabel(s) + (closed ? ', closed' : '')); if (closed) b.disabled = true;
    b.onclick = function () { state.day = s; state.time = ''; render(); };
    dayBox.appendChild(b);
  });

  // Existing bookings per artist and day: sample data. In a live build these come from the salon's calendar.
  function busy(artist, d) { var n = 0, k = artist + d; for (var i = 0; i < k.length; i++) n = (n * 31 + k.charCodeAt(i)) % 9973; var a = 540 + (n % 6) * 60, b = 660 + (n % 5) * 60; return [{ start: a, end: a + 90 }, { start: b + 120, end: b + 210 }]; }
  function chosen() { return SERVICES.filter(function (s) { return state.ids.indexOf(s.id) >= 0; }); }
  function hrs(m) { return m ? Math.floor(m / 60) + 'h' + (m % 60 ? ' ' + m % 60 + 'm' : '') : 'n/a'; }

  function render(keepFocus) {
    var sv = chosen(), t = $('times'), nm = $('nm').value.trim();
    document.querySelectorAll('.chip input[type=checkbox]').forEach(function (i) { i.checked = state.ids.indexOf(i.value) >= 0; });
    document.querySelectorAll('.add').forEach(function (b) { var on = state.ids.indexOf(b.getAttribute('data-id')) >= 0; b.setAttribute('aria-pressed', on); b.textContent = on ? 'Added' : 'Add to booking'; });
    document.querySelectorAll('.day').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-d') === state.day); });
    var n = new Date(), now = { iso: iso(n), minutes: n.getHours() * 60 + n.getMinutes() };
    var sl = R.slots(state.day, sv, busy(state.who, state.day), now);
    t.innerHTML = '';
    sl.forEach(function (x) { var b = el('button', 't', x); b.type = 'button'; b.setAttribute('aria-pressed', x === state.time); b.onclick = function () { state.time = x; render(x); }; t.appendChild(b); });
    $('hint').textContent = !sv.length ? 'Choose a treatment to see available times.' : sl.length ? sl.length + ' times available on ' + dlabel(state.day) + '.' : 'Fully booked on ' + dlabel(state.day) + '. Try another day or artist.';
    var s = R.summary(sv, state.day, state.time), a = TEAM.filter(function (x) { return x.id === state.who; })[0];
    $('sum').innerHTML = '<div><dt>Treatments</dt><dd>' + (sv.length ? sv.map(function (x) { return esc(x.name); }).join(', ') : 'None yet') + '</dd></div><div><dt>Artist</dt><dd>' + a.name + '</dd></div><div><dt>Duration</dt><dd>' + hrs(s.minutes) + '</dd></div><div><dt>When</dt><dd>' + (state.time ? dlabel(state.day) + ', ' + state.time : 'Pick a time') + '</dd></div><div><dt>Total</dt><dd>' + money(s.total) + '</dd></div><div class="big"><dt>Deposit to confirm</dt><dd>' + money(s.deposit) + '</dd></div><div><dt>Balance at the studio</dt><dd>' + money(s.balance) + '</dd></div>';
    var cur = !sv.length ? 1 : !state.time ? 3 : !nm ? 4 : 5;
    document.querySelectorAll('#steps li').forEach(function (li) { var k = +li.getAttribute('data-s'); li.className = k < cur ? 'done' : k === cur ? 'on' : ''; if (k === cur) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
    var ready = sv.length && state.time;
    $('go').setAttribute('aria-disabled', ready ? 'false' : 'true');
    $('go-why').textContent = ready ? '' : (!sv.length ? 'Add at least one treatment to continue.' : 'Pick a time to continue.');
    $('done').hidden = true;
    if (keepFocus) { var f = t.querySelector('[aria-pressed=true]'); if (f) f.focus(); }
  }
  $('nm').addEventListener('input', function () { $('nm').removeAttribute('aria-invalid'); $('nm-e').textContent = ''; render(); });
  $('go').onclick = function () {
    var sv = chosen();
    if (!sv.length || !state.time) { $('go-why').focus && 0; return; }
    var name = $('nm').value.trim();
    if (!name) { $('nm').setAttribute('aria-invalid', 'true'); $('nm-e').textContent = 'Please enter your name so the studio knows who to look for.'; $('nm').focus(); return; }
    var s = R.summary(sv, state.day, state.time), a = TEAM.filter(function (x) { return x.id === state.who; })[0];
    var m = 'Hello Velour Studio, this is ' + name + '. I would like to book:\n' + sv.map(function (x) { return '- ' + x.name; }).join('\n') + '\nArtist: ' + a.name + '\nWhen: ' + dlabel(state.day) + ' at ' + state.time + '\nTotal: ' + money(s.total) + ' (deposit ' + money(s.deposit) + ')\nPlease confirm. Thank you.';
    $('msg').textContent = m; $('wa').href = 'https://wa.me/?text=' + encodeURIComponent(m);
    var d = $('done'); d.hidden = false; d.focus(); d.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  $('copy').onclick = function () { var b = this; try { navigator.clipboard.writeText($('msg').textContent).then(function () { b.textContent = 'Copied'; }, function () { b.textContent = 'Select the text and copy it'; }); } catch (e) { b.textContent = 'Select the text and copy it'; } };
  render();
})();
