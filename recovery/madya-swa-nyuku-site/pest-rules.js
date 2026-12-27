/* Madya Swa Nyuku - quote estimator rules. Pure logic, no DOM. Prices in ZAR from the company's published price list. */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else root.PestRules = f(); })(this, function () {
  var RES = [
    { max: 1, price: 450, label: '1 room' },
    { max: 3, price: 850, label: '2 to 3 rooms' },
    { max: 6, price: 1050, label: '4 to 6 rooms' },
    { max: 9, price: 1200, label: '7 to 9 rooms' }
  ];
  var COM = { small: { price: 700, label: 'Small office or shop (up to 5 workspaces)' }, medium: { price: 1400, label: 'Medium premises (up to 20 rooms)' }, large: { price: 1900, label: 'Large premises' } };
  var EDU = { small: { price: 950, label: 'Small facility (5 rooms)' }, medium: { price: 1900, label: 'Medium facility (10 rooms)' }, large: { price: 2600, label: 'Large facility' } };
  var EXTRAS = {
    termite_class_drill: { label: 'Termite control, school classroom (drilling)', price: 1350, unit: 'per classroom' },
    termite_class_spray: { label: 'Termite control, classroom block (spraying)', price: 3600, unit: 'per block' },
    termite_building_drill: { label: 'Termite control, building block (drilling)', price: 5100, unit: 'per block' },
    termite_found_drill: { label: 'Termite control, house foundation (drilling)', price: 500, unit: 'per room' },
    termite_found_fumigate: { label: 'Termite control, house foundation (fumigation)', price: 400, unit: 'per room' },
    ants: { label: 'Ant control', price: 500, unit: 'per treatment' },
    rodents: { label: 'Rodent control', price: 360, unit: 'per treatment' },
    bedbugs: { label: 'Bed bug control', price: 750, unit: 'per treatment' },
    cockroaches: { label: 'Cockroach control', price: 650, unit: 'per treatment' },
    weeds: { label: 'Weed control', price: 30, unit: 'per m\u00b2' }
  };
  var DISCOUNTS = { none: { pct: 0, label: 'No discount' }, first: { pct: 5, label: 'First-time customer (5%)' }, annual: { pct: 10, label: 'Annual maintenance package (10%)' } };
  function money(n) { return Math.round(n * 100) / 100; }
  function whole(v) { v = Math.floor(Number(v)); return isFinite(v) && v > 0 ? v : 0; }

  function base(seg, size, rooms) {
    if (seg === 'none' || !seg) return null;
    if (seg === 'residential') {
      var r = whole(rooms);
      if (!r) return { error: 'Enter the number of rooms.' };
      for (var i = 0; i < RES.length; i++) if (r <= RES[i].max) return { label: RES[i].label, price: RES[i].price, from: r >= 7 };
      return { custom: true, label: '10 or more rooms' };
    }
    var t = seg === 'commercial' ? COM : seg === 'educational' ? EDU : null;
    if (!t || !t[size]) return { error: 'Choose a size.' };
    return { label: t[size].label, price: t[size].price, from: true };
  }

  function estimate(o) {
    o = o || {};
    var lines = [], custom = false, from = false, errors = [];
    var b = base(o.segment, o.size, o.rooms);
    if (b) {
      if (b.error) errors.push(b.error);
      else if (b.custom) custom = true;
      else { lines.push({ label: b.label, qty: 1, unit: '', amount: b.price, from: b.from }); if (b.from) from = true; }
    }
    (o.extras || []).forEach(function (x) {
      var e = EXTRAS[x.id], q = whole(x.qty);
      if (!e || !q) return;
      lines.push({ label: e.label, qty: q, unit: e.unit, amount: money(e.price * q), from: x.id.indexOf('termite') === 0 });
      if (x.id.indexOf('termite') === 0) from = true;
    });
    var sub = money(lines.reduce(function (s, l) { return s + l.amount; }, 0));
    var d = DISCOUNTS[o.discount] || DISCOUNTS.none;
    var disc = money(sub * d.pct / 100);
    return { lines: lines, subtotal: sub, discountPct: d.pct, discount: disc, total: money(sub - disc), from: from, custom: custom, errors: errors, empty: !lines.length && !custom };
  }

  function rand(n) {
    var s = (Math.round(n * 100) / 100).toFixed(n % 1 ? 2 : 0);
    var p = s.split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
    return 'R' + p.join('.');
  }
  return { estimate: estimate, rand: rand, EXTRAS: EXTRAS, DISCOUNTS: DISCOUNTS, RES: RES, COM: COM, EDU: EDU };
});
