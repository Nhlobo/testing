/* ============================================================
   MAPENGO INNOVATIONS — COMPANY FACTS (single source of truth)
   Fill in a value and it appears everywhere it is used (landing
   facts band, Company Information, PAIA manual). Leave a value
   as '' and that line is hidden automatically — nothing shows
   as a blank or a placeholder.
   ============================================================ */
window.MAPENGO_COMPANY = {
  tradingName:     'Mapengo Innovations',
  legalName:       '',   // registered name, e.g. 'Mapengo Innovations (Pty) Ltd'
  legalForm:       '',   // e.g. 'Private company (Pty) Ltd' or 'Sole proprietor'
  regNo:           '',   // CIPC registration number, e.g. '2024/123456/07'
  placeRegistered: '',   // e.g. 'Republic of South Africa'
  vatNo:           '',   // leave '' if not VAT registered
  directors:       '',   // e.g. 'Nhlovo Mathebula'
  address:         '',   // physical / legal-service address, e.g. 'Street, Suburb, Johannesburg, 2000'
  city:            'Johannesburg, Gauteng, South Africa',
  email:           'info@MapengoInnovations.co.za',
  phone:           '+27 66 552 0197',
  phoneHref:       '+27665520197',
  website:         'www.mapengoinnovations.co.za',
  infoOfficer:     'Nhlovo Mathebula, Founder & Lead Engineer',
  infoOfficerEmail:'info@MapengoInnovations.co.za',
  regulatorRegNo:  '',   // Information Regulator information-officer registration reference
  clients: [             // only add a client once they have agreed to be named
    { name: 'Kutlwane & Associates', note: 'Client' }
  ]
};
(function () {
  function fill() {
    var c = window.MAPENGO_COMPANY;
    document.querySelectorAll('[data-co]').forEach(function (el) {
      var v = c[el.getAttribute('data-co')];
      if (v) { el.textContent = v; }
      else {
        var row = el.closest('[data-co-row]');
        if (row) { row.hidden = true; }
        else { el.hidden = true; }
      }
    });
    document.querySelectorAll('[data-co-href]').forEach(function (el) {
      var k = el.getAttribute('data-co-href'), v = c[k];
      if (!v) return;
      el.setAttribute('href', k === 'email' ? 'mailto:' + v : 'tel:' + (c.phoneHref || v));
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fill); else fill();
})();
