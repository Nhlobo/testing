(function () {
  var R = window.SalonRules;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(id) { return document.getElementById(id); }
  function money(n) { return 'R' + n.toLocaleString('en-ZA').replace(/\u00a0/g, ' '); }
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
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

  /* ---------- finishes: one choice recolours the room and the hero ---------- */
  var FIN = [
    { id: 'rose', name: 'Rose Chrome', note: 'A mirror of warm rose gold. Quietly dramatic.', ac: '#e9a79c', ac2: '#f6cdc3', gl: [[.18, .07, .08], [.78, .46, .44], [.98, .8, .72]] },
    { id: 'pearl', name: 'Milk Pearl', note: 'Soft, luminous and endlessly wearable.', ac: '#d9cfc6', ac2: '#f1eae3', gl: [[.32, .28, .3], [.8, .76, .8], [1, .97, .94]] },
    { id: 'noir', name: 'Noir & Gold', note: 'Deep black gloss with a flash of gold leaf.', ac: '#d6b062', ac2: '#efd592', gl: [[.02, .02, .02], [.46, .34, .14], [.96, .78, .4]] },
    { id: 'wine', name: 'Velvet Wine', note: 'Rich, dark and unmistakably evening.', ac: '#e0788f', ac2: '#f2aebb', gl: [[.07, 0, .03], [.62, .1, .22], [.95, .4, .5]] }
  ];
  var gold = [[.15, .09, .03], [.7, .5, .2], [1, .88, .6]];
  var fins = $('fins'), now = $('finNow'), curFin = null, target = gold.map(function (c) { return c.slice(); }), pal = gold.map(function (c) { return c.slice(); });
  FIN.forEach(function (f, i) {
    var b = el('button', 'f', '<img src="img/finish-' + f.id + '.jpg" alt="" width="1200" height="1500" loading="lazy" decoding="async"><b>' + f.name + '</b><span>' + f.note + '</span>');
    b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', 'false'); b.setAttribute('aria-label', f.name + '. ' + f.note);
    b.onclick = function () { choose(i); };
    fins.appendChild(b);
  });
  function choose(i) {
    var f = FIN[i]; curFin = i;
    [].forEach.call(fins.children, function (c, k) { c.setAttribute('aria-checked', k === i ? 'true' : 'false'); });
    document.documentElement.style.setProperty('--ac', f.ac); document.documentElement.style.setProperty('--ac2', f.ac2);
    target = f.gl.map(function (c) { return c.slice(); }); now.textContent = f.name; kick();
  }

  /* ---------- treatments accordion ---------- */
  var INTRO = { 'Nails': 'Sculpted, gel and chrome, finished by hand.', 'Pedicure': 'A slow, restoring ritual.', 'Hair': 'Weaves, silk press and braids.', 'Lashes & brows': 'Soft, natural definition.' };
  var acc = $('acc');
  CATS.forEach(function (c, n) {
    var d = el('details', 'cat'); if (n === 0) d.open = true;
    d.innerHTML = '<summary><b>0' + (n + 1) + '</b><h3>' + c + '</h3><em>' + INTRO[c] + '</em><span class="pl" aria-hidden="true"></span></summary>';
    var inn = el('div', 'in'), items = SERVICES.filter(function (s) { return s.cat === c; }), half = Math.ceil(items.length / 2);
    [items.slice(0, half), items.slice(half)].forEach(function (col) { var w = el('div'); col.forEach(function (s) { w.appendChild(el('div', 'li', '<div><b>' + s.name + '</b><br><span>' + s.note + ' &middot; ' + s.minutes + ' min</span></div><div class="p">' + money(s.price) + '</div>')); }); inn.appendChild(w); });
    d.appendChild(inn); acc.appendChild(d);
  });

  /* ---------- gallery appears only when real photographs exist ---------- */
  (function () {
    var loaded = 0, mo = $('mosaic');
    for (var w = 1; w <= 8; w++) (function (w) {
      var img = new Image(); img.alt = 'Recent work, set ' + w; img.decoding = 'async';
      img.onload = function () { var f = el('figure', 'ph tile t' + w); f.appendChild(img); mo.appendChild(f); loaded++; $('work').hidden = false; };
      img.src = 'photos/work-' + w + '.jpg';
    })(w);
  })();

  /* ---------- booking ---------- */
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
  /* ---------- reveal, header, cursor, magnetic buttons ---------- */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .12 }) : null;
  document.querySelectorAll('.rv').forEach(function (n) { if (io) io.observe(n); else n.classList.add('in'); });
  var hd = $('hd'), lastY = 0;
  addEventListener('scroll', function () { var y = scrollY; hd.classList.toggle('s', y > 40); hd.classList.toggle('h', y > lastY && y > 420); lastY = y; }, { passive: true });
  var cur = document.querySelector('.cursor');
  if (!matchMedia('(hover: none)').matches) {
    addEventListener('mousemove', function (e) { cur.classList.add('on'); cur.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px) translate(-50%,-50%)'; }, { passive: true });
    document.addEventListener('mouseover', function (e) { cur.classList.toggle('big', !!e.target.closest('a,button,.f,summary,label')); });
    if (!reduce) document.querySelectorAll('.mag').forEach(function (b) {
      b.addEventListener('mousemove', function (e) { var r = b.getBoundingClientRect(); b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .22) + 'px,' + ((e.clientY - r.top - r.height / 2) * .3) + 'px)'; });
      b.addEventListener('mouseleave', function () { b.style.transform = ''; });
    });
  }
  // parallax on the finish images
  var imgs = [].slice.call(fins.querySelectorAll('img'));
  /* ---------- liquid hero (WebGL). Falls back to the still image. ---------- */
  var cv = $('gl'), gl = null, raf = 0, vis = true, t0 = performance.now(), mx = .5, my = .5, smx = .5, smy = .5;
  function kick() { if (!raf && gl && vis) raf = requestAnimationFrame(frame); }
  try { gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' }); } catch (e) { gl = null; }
  if (gl) {
    var vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    var fs = 'precision highp float;uniform vec2 r;uniform float t;uniform vec2 m;uniform vec3 c0,c1,c2;' +
      'float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}' +
      'float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}' +
      'float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.02+vec2(3.1,1.7);a*=.5;}return s;}' +
      'float h(vec2 p){vec2 q=vec2(fbm(p+t*.05),fbm(p+vec2(5.2,1.3)-t*.04));vec2 w=vec2(fbm(p+3.*q+vec2(1.7,9.2)+.12*t),fbm(p+3.*q+vec2(8.3,2.8)-.09*t));return fbm(p+3.*w);}' +
      'void main(){vec2 uv=gl_FragCoord.xy/r;vec2 p=(gl_FragCoord.xy-.5*r)/min(r.x,r.y)*1.7+(m-.5)*.5;float e=.004;float v=h(p);' +
      'float dx=h(p+vec2(e,0.))-v,dy=h(p+vec2(0.,e))-v;vec3 n=normalize(vec3(-dx*34.,-dy*34.,1.));' +
      'float k=.5+1.35*(n.x*.55+n.y*.8)+.25*(v-.5);k=clamp(k,0.,1.);' +
      'vec3 col=k<.5?mix(c0,c1,smoothstep(0.,.5,k)):mix(c1,c2,smoothstep(.5,1.,k));' +
      'vec3 L=normalize(vec3(-.45+(m.x-.5)*.6,-.55+(m.y-.5)*.6,.7));vec3 H=normalize(L+vec3(0.,0.,1.));float s=pow(max(dot(n,H),0.),70.)*1.2+pow(max(dot(n,H),0.),12.)*.1;' +
      'col=col*(.72+.45*n.z)+s*vec3(1.,.96,.9);col*=1.-.4*dot(uv-.5,uv-.5)*2.;gl_FragColor=vec4(col,1.);}';
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; }
    var v = sh(gl.VERTEX_SHADER, vs), f = sh(gl.FRAGMENT_SHADER, fs);
    if (!v || !f) gl = null; else {
      var pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) gl = null; else {
        gl.useProgram(pr); var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        var loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        var U = {}; ['r', 't', 'm', 'c0', 'c1', 'c2'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
        function size() { var s = Math.min(devicePixelRatio || 1, 1.25) * .62; cv.width = Math.max(2, Math.round(cv.clientWidth * s)); cv.height = Math.max(2, Math.round(cv.clientHeight * s)); gl.viewport(0, 0, cv.width, cv.height); }
        size(); addEventListener('resize', function () { size(); kick(); });
      }
    }
  }
  function draw(ts) {
    for (var i = 0; i < 3; i++) for (var k = 0; k < 3; k++) pal[i][k] += (target[i][k] - pal[i][k]) * .06;
    smx += (mx - smx) * .05; smy += (my - smy) * .05;
    gl.uniform2f(U.r, cv.width, cv.height); gl.uniform1f(U.t, reduce ? 4 : (ts - t0) / 1000); gl.uniform2f(U.m, smx, smy);
    gl.uniform3fv(U.c0, pal[0]); gl.uniform3fv(U.c1, pal[1]); gl.uniform3fv(U.c2, pal[2]); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function settled() { for (var i = 0; i < 3; i++) for (var k = 0; k < 3; k++) if (Math.abs(target[i][k] - pal[i][k]) > .004) return false; return true; }
  function frame(ts) { raf = 0; if (!gl || !vis) return; draw(ts); cv.classList.add('on'); if (!reduce || !settled()) raf = requestAnimationFrame(frame); }
  if (gl) {
    addEventListener('mousemove', function (e) { mx = e.clientX / innerWidth; my = 1 - e.clientY / innerHeight; }, { passive: true });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; if (vis) kick(); }).observe($('heroBg'));
    document.addEventListener('visibilitychange', function () { vis = !document.hidden; if (vis) kick(); });
    kick();
  }
  // finish images drift slightly as you scroll
  if (!reduce) addEventListener('scroll', function () { var h = innerHeight; imgs.forEach(function (im) { var r = im.parentNode.getBoundingClientRect(); if (r.bottom < 0 || r.top > h) return; im.style.translate = '0 ' + (((r.top + r.height / 2) - h / 2) * -.05).toFixed(1) + 'px'; }); }, { passive: true });
  choose(2);
})();
