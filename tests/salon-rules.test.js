const test = require('node:test'); const assert = require('node:assert');
const R = require('../work/salon/booking-rules.js');
const gel = { minutes: 60, price: 320 }, set = { minutes: 120, price: 650 };
const now = { iso: '2026-01-01', minutes: 0 };
test('duration and total add up', () => { assert.equal(R.duration([gel, set]), 180); assert.equal(R.total([gel, set]), 970); });
test('bad input is treated as zero', () => { assert.equal(R.duration([{ minutes: -5 }, {}]), 0); assert.equal(R.total([{ price: -1 }]), 0); });
test('no services, no slots', () => assert.deepEqual(R.slots('2026-03-04', [], [], now), []));
test('Sunday is closed', () => assert.deepEqual(R.slots('2026-03-01', [gel], [], now), []));
test('closed dates are respected', () => assert.deepEqual(R.slots('2026-03-04', [gel], [], now, ['2026-03-04']), []));
test('first slot is opening time, last slot ends by closing', () => {
  const s = R.slots('2026-03-04', [gel], [], now); assert.equal(s[0], '09:00'); assert.equal(s[s.length - 1], '17:00');
});
test('long service cannot start late', () => {
  const s = R.slots('2026-03-04', [set], [], now); assert.equal(s[s.length - 1], '16:00');
});
test('a booking blocks overlapping slots and keeps a buffer', () => {
  const s = R.slots('2026-03-04', [gel], [{ start: 600, end: 660 }], now);
  assert.ok(!s.includes('10:00') && !s.includes('10:30') && !s.includes('11:00'));
  assert.ok(s.includes('11:30'));
});
test('a slot just before a booking needs a buffer too', () => {
  const s = R.slots('2026-03-04', [gel], [{ start: 600, end: 660 }], now);
  assert.ok(!s.includes('09:00'));
  assert.ok(!s.includes('09:30'));
});
test('same-day bookings need two hours notice', () => {
  const s = R.slots('2026-03-04', [gel], [], { iso: '2026-03-04', minutes: 600 });
  assert.equal(s[0], '12:00');
});
test('past days have no slots', () => assert.deepEqual(R.slots('2026-03-03', [gel], [], { iso: '2026-03-04', minutes: 0 }), []));
test('Saturday closes at 15:00', () => { const s = R.slots('2026-03-07', [gel], [], now); assert.equal(s[0], '08:00'); assert.equal(s[s.length - 1], '14:00'); });
test('Thursday and Friday stay open late', () => { const s = R.slots('2026-03-05', [gel], [], now); assert.equal(s[s.length - 1], '18:00'); });
test('deposit is 30%, rounded up to R10, at least R100', () => {
  assert.equal(R.deposit(650), 200); assert.equal(R.deposit(250), 100); assert.equal(R.deposit(1200), 360);
});
test('deposit never exceeds the price', () => { assert.equal(R.deposit(80), 80); assert.equal(R.deposit(0), 0); });
test('summary balance is total minus deposit', () => { const x = R.summary([set], '2026-03-04', '10:00'); assert.equal(x.deposit + x.balance, 650); });
