/* Paint-order rules for the Juta Daco case study.
   Pure functions: no page, no network, nothing hidden. The same file runs
   in the browser (the calculator on the page) and under the test runner. */
(function (root) {
  'use strict';

  var PROVINCES = {
    EC: 'Eastern Cape', FS: 'Free State', GP: 'Gauteng', KZN: 'KwaZulu-Natal',
    LP: 'Limpopo', MP: 'Mpumalanga', NC: 'Northern Cape', NW: 'North West', WC: 'Western Cape'
  };
  var LOCAL = { GP: true, LP: true };          // delivery zone with the lower fee
  var FEE_LOCAL = 200, FEE_FAR = 450, MIN_FAR = 5000;

  function deliveryFee(code) {
    if (!PROVINCES[code]) return null;
    return LOCAL[code] ? FEE_LOCAL : FEE_FAR;
  }

  /* items: [{ price: number, qty: number }] */
  function quote(code, items) {
    var fee = deliveryFee(code);
    if (fee === null) return { ok: false, reason: 'province', message: 'Choose a province.' };
    var subtotal = 0;
    (items || []).forEach(function (i) {
      var q = Math.max(0, Math.floor(Number(i.qty) || 0));
      subtotal += q * (Number(i.price) || 0);
    });
    if (subtotal === 0) return { ok: false, reason: 'empty', subtotal: 0, delivery: fee, message: 'Add at least one item.' };
    if (!LOCAL[code] && subtotal < MIN_FAR) {
      var short = MIN_FAR - subtotal;
      return { ok: false, reason: 'minimum', subtotal: subtotal, delivery: fee, short: short,
        message: 'Orders outside Gauteng and Limpopo start at R' + MIN_FAR.toLocaleString('en-ZA') +
                 '. Add R' + short.toLocaleString('en-ZA') + ' more.' };
    }
    return { ok: true, subtotal: subtotal, delivery: fee, total: subtotal + fee, message: 'Ready to confirm.' };
  }

  var api = { PROVINCES: PROVINCES, deliveryFee: deliveryFee, quote: quote, FEE_LOCAL: FEE_LOCAL, FEE_FAR: FEE_FAR, MIN_FAR: MIN_FAR };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.JDRules = api;
})(typeof window !== 'undefined' ? window : globalThis);
