/* Booking rules: pure functions, no DOM, no network. Times are minutes from midnight. */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else root.SalonRules = f(); })(typeof self !== 'undefined' ? self : this, function () {
  var GRID = 30, BUFFER = 10, LEAD = 120, DEPOSIT_RATE = 0.3, DEPOSIT_MIN = 100;
  // 0 = Sunday. Closed days are null. [open, close]
  var HOURS = { 0: null, 1: [540, 1080], 2: [540, 1080], 3: [540, 1080], 4: [540, 1140], 5: [540, 1140], 6: [480, 900] };
  function hm(m) { return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }
  function dayHours(iso) { var d = new Date(iso + 'T12:00:00'); return HOURS[d.getDay()] || null; }
  function duration(services) { return services.reduce(function (t, s) { return t + Math.max(0, +s.minutes || 0); }, 0); }
  function total(services) { return services.reduce(function (t, s) { return t + Math.max(0, +s.price || 0); }, 0); }
  function deposit(amount) {
    if (!(amount > 0)) return 0;
    return Math.min(amount, Math.max(DEPOSIT_MIN, Math.ceil(amount * DEPOSIT_RATE / 10) * 10));
  }
  /* booked: array of {start, end} (minutes) for the chosen technician on that day.
     now: {iso, minutes} so the function stays testable. */
  function slots(iso, services, booked, now, closedDates) {
    var dur = duration(services);
    if (dur <= 0) return [];
    if (closedDates && closedDates.indexOf(iso) !== -1) return [];
    var h = dayHours(iso); if (!h) return [];
    if (now && iso < now.iso) return [];
    var earliest = now && iso === now.iso ? now.minutes + LEAD : 0;
    var out = [];
    for (var t = h[0]; t + dur <= h[1]; t += GRID) {
      if (t < earliest) continue;
      var clash = (booked || []).some(function (b) { return t < b.end + BUFFER && t + dur + BUFFER > b.start; });
      if (!clash) out.push(hm(t));
    }
    return out;
  }
  function summary(services, iso, time) {
    var tot = total(services), dep = deposit(tot);
    return { minutes: duration(services), total: tot, deposit: dep, balance: tot - dep, iso: iso, time: time };
  }
  return { GRID: GRID, BUFFER: BUFFER, LEAD: LEAD, HOURS: HOURS, hm: hm, dayHours: dayHours, duration: duration, total: total, deposit: deposit, slots: slots, summary: summary };
});
