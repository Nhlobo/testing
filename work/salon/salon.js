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
    { id: 'a1', name: 'Amara', role: 'Nail artist', line: 'Chrome, marble and sculpted sets.' },
    { id: 'a2', name: 'Naledi', role: 'Hair artist', line: 'Weaves, silk press and braids.' },
    { id: 'a3', name: 'Zinhle', role: 'Lash and brow artist', line: 'Soft, natural, long-lasting.' }
  ];
  var CATS = ['Nails', 'Pedicure', 'Hair', 'Lashes & brows'];
  function $(id) { return document.getElementById(id); }
  function money(n) { return 'R' + n.toLocaleString('en-ZA').replace(/ /g, ' '); }
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  var cats = CATS.map(function (c) { return c; });

  // photographs: each slot loads photos/<name>.jpg; if the file is not there yet, a quiet placeholder names what to add
  function photo(f) {
    var src = f.getAttribute('data-src'), label = f.getAttribute('data-label') || 'Photograph';
    var img = new Image(); img.alt = f.getAttribute('data-alt') || ''; img.decoding = 'async'; img.loading = f.classList.contains('hero-ph') ? 'eager' : 'lazy';
    img.onload = function () { f.classList.add('on'); f.appendChild(img); };
    img.onerror = function () { f.classList.add('empty'); f.setAttribute('role', 'img'); f.setAttribute('aria-label', label + ' (photograph to be added)'); var n = document.createElement('span'); n.className = 'ph-note'; n.textContent = 'Photograph to be added'; f.appendChild(n); };
    img.src = src;
  }
  var INTRO = { 'Nails': 'Sculpted, gel and chrome, finished by hand.', 'Pedicure': 'A slow, restoring ritual from the knee down.', 'Hair': 'Weaves, silk press and braids, installed with care.', 'Lashes & brows': 'Soft, natural definition that lasts.' };
  var SLUG = { 'Nails': 'nails', 'Pedicure': 'pedicure', 'Hair': 'hair', 'Lashes & brows': 'lashes' };
  var rows = $('rows');
  CATS.forEach(function (c, n) {
    var r = el('article', 'row' + (n % 2 ? ' flip' : ''));
    var f = el('figure', 'ph'); f.setAttribute('data-src', 'photos/' + SLUG[c] + '.jpg'); f.setAttribute('data-label', c + ' photograph'); f.setAttribute('data-alt', c + ' at the studio');
    var d = el('div', 'row-copy', '<p class="kicker">0' + (n + 1) + '</p><h3>' + c + '</h3><p class="lead">' + INTRO[c] + '</p>');
    var ul = el('ul', 'list');
    SERVICES.filter(function (s) { return s.cat === c; }).forEach(function (s) { ul.appendChild(el('li', '', '<div><b>' + s.name + '</b><br><span>' + s.note + ' &middot; ' + s.minutes + ' min</span></div><div class="p">' + money(s.price) + '</div>')); });
    var bk = el('a', 'ghost', 'Book ' + c.toLowerCase()); bk.href = '#book';
    d.appendChild(ul); d.appendChild(bk); r.appendChild(f); r.appendChild(d); rows.appendChild(r);
  });
  var mo = $('mosaic');
  for (var w = 1; w <= 8; w++) { var m = el('figure', 'ph tile t' + w); m.setAttribute('data-src', 'photos/work-' + w + '.jpg'); m.setAttribute('data-label', 'Work photograph ' + w); m.setAttribute('data-alt', 'Recent work, set ' + w); mo.appendChild(m); }
  document.querySelectorAll('.ph').forEach(photo);

  // booking
  var state = { ids: [], who: 'a1', day: '', time: '' };
  var pick = $('pick');
  SERVICES.forEach(function (s) {
    var l = el('label', 'opt', '<input type="checkbox" value="' + s.id + '"><span>' + s.name + '<small>' + s.minutes + ' min</small></span><span class="p">' + money(s.price) + '</span>');
    l.querySelector('input').onchange = function (e) { var i = state.ids.indexOf(s.id); if (e.target.checked && i < 0) state.ids.push(s.id); if (!e.target.checked && i >= 0) state.ids.splice(i, 1); state.time = ''; render(); };
    pick.appendChild(l);
  });
  var who = $('who'); TEAM.forEach(function (t) { var o = el('option', '', t.name + ', ' + t.role.toLowerCase()); o.value = t.id; who.appendChild(o); });
  who.onchange = function () { state.who = who.value; state.time = ''; render(); };
  var day = $('day');
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  var today = new Date(); day.min = iso(today); var first = new Date(today); first.setDate(first.getDate() + 1); while (R.dayHours(iso(first)) === null) first.setDate(first.getDate() + 1); day.value = state.day = iso(first);
  day.onchange = function () { state.day = day.value; state.time = ''; render(); };
  // Existing bookings for the day, per artist. In the live product these come from the salon's calendar.
  function busy(artist, d) { var n = 0, k = artist + d; for (var i = 0; i < k.length; i++) n = (n * 31 + k.charCodeAt(i)) % 9973; var a = 540 + (n % 6) * 60, b = 660 + (n % 5) * 60; return [{ start: a, end: a + 90 }, { start: b + 120, end: b + 210 }]; }
  function chosen() { return SERVICES.filter(function (s) { return state.ids.indexOf(s.id) >= 0; }); }
  function render() {
    var sv = chosen(), t = $('times'); t.innerHTML = '';
    var n = new Date(), now = { iso: iso(n), minutes: n.getHours() * 60 + n.getMinutes() };
    var sl = R.slots(state.day, sv, busy(state.who, state.day), now);
    sl.forEach(function (x) { var b = el('button', 't', x); b.type = 'button'; b.setAttribute('aria-pressed', x === state.time); b.onclick = function () { state.time = x; render(); }; t.appendChild(b); });
    $('hint').textContent = !sv.length ? 'Choose a treatment to see available times.' : R.dayHours(state.day) === null ? 'We are closed on Sundays. Please pick another day.' : sl.length ? sl.length + ' times available.' : 'Fully booked. Try another day or artist.';
    var s = R.summary(sv, state.day, state.time), d = $('sum');
    d.innerHTML = '<div><dt>Treatments</dt><dd>' + (sv.length ? sv.map(function (x) { return x.name; }).join(', ') : 'None yet') + '</dd></div><div><dt>Duration</dt><dd>' + (s.minutes ? Math.floor(s.minutes / 60) + 'h ' + (s.minutes % 60 ? s.minutes % 60 + 'm' : '').trim() : 'n/a') + '</dd></div><div><dt>When</dt><dd>' + (state.time ? state.day + ' at ' + state.time : 'Pick a time') + '</dd></div><div><dt>Total</dt><dd>' + money(s.total) + '</dd></div><div class="big"><dt>Deposit to confirm</dt><dd>' + money(s.deposit) + '</dd></div><div><dt>Balance at the studio</dt><dd>' + money(s.balance) + '</dd></div>';
    $('go').disabled = !(sv.length && state.time); $('done').hidden = true;
  }
  $('go').onclick = function () {
    var sv = chosen(), s = R.summary(sv, state.day, state.time), a = TEAM.filter(function (x) { return x.id === state.who; })[0];
    var m = 'Hello, I would like to book:\n' + sv.map(function (x) { return '- ' + x.name; }).join('\n') + '\nArtist: ' + a.name + '\nDate: ' + state.day + ' at ' + state.time + '\nTotal: ' + money(s.total) + ' (deposit ' + money(s.deposit) + ')\nPlease confirm. Thank you.';
    $('msg').textContent = m; $('wa').href = 'https://wa.me/?text=' + encodeURIComponent(m); $('done').hidden = false; $('done').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  $('copy').onclick = function () { try { navigator.clipboard.writeText($('msg').textContent); this.textContent = 'Copied'; } catch (e) { } };
  var pp = $('people'); TEAM.forEach(function (t) { pp.appendChild(el('div', 'person', '<div class="mono" aria-hidden="true">' + t.name[0] + '</div><h3>' + t.name + '</h3><p>' + t.role + '. ' + t.line + '</p>')); });
  render();
})();
