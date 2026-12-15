/* Juta Daco case study: the order-rules calculator and the work filter.
   Runs entirely in the browser. Nothing is sent anywhere. */
(function () {
  'use strict';
  var R = window.JDRules;
  if (!R) return;
  var PRODUCTS = ['FE Non-Drip Enamel', 'FE Gloss Enamel', 'FE Painters Pro Soft Sheen', 'FE Super Acrylic', 'FE Walls & Ceilings', 'FE Severe Weather', 'FE Whispers'];
  var PRICE = 850;
  var fmt = function (n) { return 'R' + Number(n).toLocaleString('en-ZA'); };

  var root = document.getElementById('jd-calc');
  if (root) {
    var sel = root.querySelector('#jd-prov'), list = root.querySelector('.jd-items');
    var qty = PRODUCTS.map(function () { return 0; });
    Object.keys(R.PROVINCES).forEach(function (c) {
      var o = document.createElement('option'); o.value = c; o.textContent = R.PROVINCES[c]; sel.appendChild(o);
    });
    PRODUCTS.forEach(function (name, i) {
      var li = document.createElement('li');
      li.innerHTML = '<div><span class="nm"></span><span class="pr">' + fmt(PRICE) + ' each</span></div>' +
        '<div class="jd-step" role="group"><button type="button" aria-label="Fewer"></button><output aria-live="off">0</output><button type="button" aria-label="More"></button></div>';
      li.querySelector('.nm').textContent = name;
      var b = li.querySelectorAll('button'); b[0].textContent = '−'; b[1].textContent = '+';
      b[0].setAttribute('aria-label', 'Fewer ' + name); b[1].setAttribute('aria-label', 'More ' + name);
      b[0].addEventListener('click', function () { set(i, qty[i] - 1); });
      b[1].addEventListener('click', function () { set(i, qty[i] + 1); });
      li._out = li.querySelector('output'); list.appendChild(li);
    });
    var rows = list.children;
    function set(i, v) { qty[i] = Math.max(0, Math.min(99, v)); rows[i]._out.textContent = qty[i]; render(); }
    function render() {
      var q = R.quote(sel.value, qty.map(function (n) { return { price: PRICE, qty: n }; }));
      var sub = q.subtotal || 0, del = sel.value ? (q.delivery == null ? R.deliveryFee(sel.value) : q.delivery) : 0;
      root.querySelector('[data-k=sub]').textContent = fmt(sub);
      root.querySelector('[data-k=del]').textContent = sel.value ? fmt(del) : '—';
      root.querySelector('[data-k=tot]').textContent = q.ok ? fmt(q.total) : '—';
      var st = root.querySelector('.jd-status');
      st.textContent = q.message; st.setAttribute('data-ok', q.ok ? 'true' : (q.reason === 'minimum' ? 'false' : ''));
    }
    sel.addEventListener('change', render);
    root.querySelectorAll('[data-pre]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var p = btn.getAttribute('data-pre').split(':'); sel.value = p[0];
        var n = Number(p[1]); qty = PRODUCTS.map(function (_, i) { return i === 0 ? n : 0; });
        qty.forEach(function (v, i) { rows[i]._out.textContent = v; }); render();
      });
    });
    render();
  }

  var chips = document.querySelectorAll('.jd-chip[data-trade]');
  if (chips.length) {
    var figs = document.querySelectorAll('.jd-gal figure');
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        var t = c.getAttribute('data-trade');
        chips.forEach(function (x) { x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); });
        figs.forEach(function (f) { f.hidden = !(t === 'all' || f.getAttribute('data-trade') === t); });
      });
    });
  }
})();
