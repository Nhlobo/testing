const test = require('node:test'); const assert = require('node:assert');
const P = require('../assets/js/pest-rules.js');
const e = (o) => P.estimate(o);
test('residential bands', () => {
  assert.equal(e({ segment: 'residential', rooms: 1 }).total, 450);
  assert.equal(e({ segment: 'residential', rooms: 2 }).total, 850);
  assert.equal(e({ segment: 'residential', rooms: 3 }).total, 850);
  assert.equal(e({ segment: 'residential', rooms: 4 }).total, 1050);
  assert.equal(e({ segment: 'residential', rooms: 6 }).total, 1050);
  assert.equal(e({ segment: 'residential', rooms: 7 }).total, 1200);
});
test('7 to 9 rooms is a from-price', () => { assert.equal(e({ segment: 'residential', rooms: 8 }).from, true); assert.equal(e({ segment: 'residential', rooms: 3 }).from, false); });
test('10+ rooms goes to custom quote', () => { const r = e({ segment: 'residential', rooms: 12 }); assert.equal(r.custom, true); assert.equal(r.total, 0); });
test('missing rooms is an error, not a price', () => { const r = e({ segment: 'residential', rooms: '' }); assert.equal(r.errors.length, 1); assert.equal(r.total, 0); });
test('commercial and educational sizes', () => {
  assert.equal(e({ segment: 'commercial', size: 'small' }).total, 700);
  assert.equal(e({ segment: 'commercial', size: 'medium' }).total, 1400);
  assert.equal(e({ segment: 'commercial', size: 'large' }).total, 1900);
  assert.equal(e({ segment: 'educational', size: 'small' }).total, 950);
  assert.equal(e({ segment: 'educational', size: 'medium' }).total, 1900);
  assert.equal(e({ segment: 'educational', size: 'large' }).total, 2600);
});
test('unknown size is an error', () => assert.equal(e({ segment: 'commercial', size: 'huge' }).errors.length, 1));
test('weeds are per square metre', () => assert.equal(e({ segment: 'none', extras: [{ id: 'weeds', qty: 120 }] }).total, 3600));
test('foundation work scales per room', () => assert.equal(e({ segment: 'none', extras: [{ id: 'termite_found_drill', qty: 5 }] }).total, 2500));
test('termite lines are marked from', () => assert.equal(e({ segment: 'none', extras: [{ id: 'termite_class_drill', qty: 1 }] }).from, true));
test('first-time discount is 5%', () => { const r = e({ segment: 'residential', rooms: 2, discount: 'first' }); assert.equal(r.discount, 42.5); assert.equal(r.total, 807.5); });
test('annual discount is 10% and discounts do not stack', () => { const r = e({ segment: 'residential', rooms: 2, discount: 'annual' }); assert.equal(r.total, 765); assert.equal(r.discountPct, 10); });
test('base plus extras add up', () => assert.equal(e({ segment: 'commercial', size: 'small', extras: [{ id: 'rodents', qty: 1 }, { id: 'ants', qty: 2 }] }).subtotal, 700 + 360 + 1000));
test('bad quantities are ignored', () => assert.equal(e({ segment: 'none', extras: [{ id: 'ants', qty: -3 }, { id: 'nope', qty: 2 }, { id: 'rodents', qty: 'x' }] }).empty, true));
test('rand formatting', () => { assert.equal(P.rand(1050), 'R1\u00a0050'); assert.equal(P.rand(807.5), 'R807.50'); });
test('business and school prices are all "from" prices', () => {
  assert.equal(e({ segment: 'commercial', size: 'small' }).from, true);
  assert.equal(e({ segment: 'educational', size: 'small' }).from, true);
});
