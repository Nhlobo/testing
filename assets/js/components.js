/**
 * Mapengo Innovations — components.js
 * Injects shared header and footer into every page.
 */

(function () {
  'use strict';

  /* ── Base path detection ────────────────────────────────── */
  function getBasePath() {
    const path = window.location.pathname;
    const parts = path.replace(/\/$/, '').split('/').filter(Boolean);

    const repoName = 'testing';
    const repoIdx = parts.indexOf(repoName);
    let subParts;

    if (repoIdx !== -1) {
      subParts = parts.slice(repoIdx + 1);
    } else {
      subParts = parts;
    }

    const lastPart = subParts[subParts.length - 1] || '';
    if (lastPart.includes('.')) {
      subParts = subParts.slice(0, -1);
    }

    const depth = subParts.length;
    if (depth === 0) return './';
    return '../'.repeat(depth);
  }

  const BASE = getBasePath();

  /* Logo: vector SVG, inline, drawn in currentColor (set by CSS) so it is razor sharp at any size. */
  const LOGO_SVG = '<svg class="logo-mark" viewBox="0 0 608 441" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><path fill="currentColor" d="M66.46 8.86C57.26 16.73 49.57 26.58 42 36.17C20.16 63.84 3.5 93.72 8.3 130.17C9.72 140.99 12.32 151.66 17.25 161.5C26.59 180.2 40.44 196.3 56.17 209.96C71.09 222.92 88.15 234.37 105.83 243.21C110.25 245.42 114.66 247.63 119.17 249.65C122.13 250.98 127.03 252.11 129.46 254.04C130.52 254.88 130.25 255.71 130.75 256.67C130.06 257.32 130.15 258.12 129 258.52C125.6 259.68 121.23 259.13 117.67 259.41C113.69 259.73 109.75 260.7 105.83 261.42C90.74 264.2 77.53 272.8 66.83 283.5C61.96 288.37 56.76 294.87 56.29 301.83C56.76 302.29 56.94 302.99 57.52 303.44C61.64 306.62 72.58 309.11 77.83 310.35C105.38 316.88 134.02 309.08 158.33 295.65C168.64 289.95 192.72 273.69 204.33 281.32C210.41 285.33 220.45 307.37 224.57 314.83C234.32 332.47 243.89 350.2 253.64 367.83C259.56 378.55 264.86 389.61 270.78 400.33C275.1 408.15 283.12 425.59 290.33 429.96C293.47 431.85 297.07 432.32 300.67 432.61C304.66 432.92 308.39 432.8 312.17 431.31C323.35 426.89 330.3 410.13 335.89 400C351.48 371.79 366.39 343.21 381.97 315C386.25 307.26 394.41 289.95 399.72 284.17C401.03 282.74 402.71 281.73 404.5 281.03C416.64 276.23 434.7 288.32 445 294.01C465.75 305.48 490.03 314.35 514 312.46C518.92 312.07 523.74 311.83 528.5 310.45C533.55 308.99 543.84 306.96 547.82 303.89C548.59 303.3 548.79 302.5 549.38 301.83C549.34 295.69 545.1 290.5 541.29 285.83C531.31 273.61 516.33 263.99 500.67 261.11C496.95 260.42 493.25 259.7 489.5 259.21C485.77 258.72 481.22 259.2 477.67 257.98C476.49 257.58 476.56 256.81 475.83 256.17C476.37 255.35 476.16 254.56 477.18 253.83C479.89 251.9 483.91 251 487 249.78C491.59 247.97 496.18 245.67 500.5 243.29C519.18 232.96 537.16 221.88 553.33 207.83C563.42 199.07 573.08 189.2 580.45 178C588.3 166.06 594.52 153.11 597.82 139.17C603.55 114.97 596.52 86.07 584.69 64.67C581.08 58.13 576.77 51.91 572.45 45.83C566.02 36.79 559.04 27.72 551.41 19.67C549 17.12 544.81 11.79 541.67 10.46C541.23 10.28 540.68 10.61 540.41 10.52C540.42 10.88 539.96 11.29 540.04 11.83C540.48 14.57 542.37 17.42 543.39 20C545.64 25.71 547.73 31.86 549.15 37.83C554.14 58.91 557.56 82.76 553.59 104.33C549.6 125.99 536.21 143.45 521 158.67C491.65 188.02 454.26 207.66 417.5 226.04C407.28 231.15 396.93 236.17 386.5 240.84C379.49 243.98 371.4 246.95 365.67 252.22C360.11 257.33 356.24 268.22 352.49 275C343.01 292.16 334.18 309.67 324.7 326.83C319.29 336.62 311.96 351.05 298.17 346.33C287.4 342.65 283.18 329.07 278.17 320C270.32 305.8 262.54 291.52 254.98 277.17C251.05 269.7 246.74 259.2 241.21 253C236.79 248.04 229.97 245.63 224.17 242.73C212.67 236.98 200.99 231.62 189.5 225.88C155.72 208.99 115.04 187.42 88 161.11C76.34 149.77 64.3 137.23 58.22 121.83C49.14 98.82 49.86 70.46 55.5 46.67C57.65 37.59 60.83 29.06 64.04 20.33C64.91 17.98 67.97 12.13 67.4 9.84C67.25 9.23 66.59 9.15 66.46 8.86Z"/></svg>';

  /* ── Navigation data ────────────────────────────────────── */
  /* Desktop bar: only what a buyer needs. Blog, Technologies and Careers live in the footer. */
  const navLinks = [
    { label: 'Services',     href: 'services/' },
    { label: 'Work',         href: 'work/' },
    { label: 'Pricing',      href: 'pricing/' },
    { label: 'About',        href: 'about/' },
    { label: 'Contact',      href: 'contact/' },
  ];

  /* Phone / small tablet drawer: the full list. */
  const mobileLinks = [
    { label: 'Home',         href: '' },
    { label: 'Services',     href: 'services/' },
    { label: 'Work',         href: 'work/' },
    { label: 'Pricing',      href: 'pricing/' },
    { label: 'About',        href: 'about/' },
    { label: 'Technologies', href: 'technologies/' },
    { label: 'Blog',         href: 'blog/' },
    { label: 'Careers',      href: 'careers/' },
    { label: 'Contact',      href: 'contact/' },
  ];

  /* ── Active link detection ──────────────────────────────── */
  function isActiveLink(href) {
    const path = window.location.pathname;
    if (href === '') {
      return path === '/' || path.endsWith('/testing/') || path.endsWith('/testing/index.html');
    }
    return path.includes('/' + href.replace(/\/$/, ''));
  }

  /* ── Header HTML ────────────────────────────────────────── */
  function buildHeader() {
    const navItems = navLinks.map(link => {
      const active = isActiveLink(link.href) ? ' active' : '';
      return `<a href="${BASE}${link.href}" class="nav-link${active}">${link.label}</a>`;
    }).join('');

    const mobileItems = mobileLinks.map(link => {
      const active = isActiveLink(link.href) ? ' active' : '';
      return `<a href="${BASE}${link.href}" class="mobile-nav-link${active}">${link.label}</a>`;
    }).join('');

    return `
<div class="header-inner">
  <a href="${BASE}" class="header-logo" aria-label="Mapengo Innovations — Home">
    ${LOGO_SVG}
  </a>

  <nav class="header-nav" aria-label="Main navigation">
    ${navItems}
  </nav>

  <div class="header-cta">
    <a href="${BASE}contact/" class="btn btn-primary btn-sm">Request a Quote</a>
    <button class="hamburger" id="hamburger" aria-label="Toggle menu" aria-expanded="false" aria-controls="mobile-nav" aria-haspopup="true">
      <span></span>
      <span></span>
      <span></span>
    </button>
  </div>
</div>

<!-- Mobile nav overlay -->
<div class="mobile-nav-overlay" id="mobile-nav-overlay" aria-hidden="true"></div>

<!-- Mobile navigation -->
<nav class="mobile-nav" id="mobile-nav" aria-label="Mobile navigation" aria-hidden="true">
  <button class="mobile-nav-close" id="mobile-nav-close" type="button" aria-label="Close navigation">
    <span aria-hidden="true">&times;</span>
    <span>Close</span>
  </button>
  ${mobileItems}
  <div class="mobile-nav-footer">
    <a href="${BASE}contact/" class="btn btn-primary" style="width:100%;justify-content:center;">Request a Quote &rarr;</a>
  </div>
</nav>`;
  }

  /* ── Footer HTML ────────────────────────────────────────── */
  function buildFooter() {
    return `
<div class="footer-main">
  <div class="container">
    <div class="footer-grid">
      <!-- Brand column -->
      <div class="footer-brand">
        <a href="${BASE}" class="footer-logo" aria-label="Mapengo Innovations">
          ${LOGO_SVG}
        </a>
        <p>Mapengo Innovations is a South African software company focused on practical outcomes. We design and build fast websites, secure web applications, and mobile apps for startups, SMEs, and established teams.</p>
        <div class="footer-social">
          <a href="https://linkedin.com/company/mapengo-innovations" class="social-link" aria-label="LinkedIn" target="_blank" rel="noopener">
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z"/><circle cx="4" cy="4" r="2" fill="currentColor"/></svg>
          </a>
          <a href="https://facebook.com/mapengoinnovations" class="social-link" aria-label="Facebook" target="_blank" rel="noopener">
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 22v-8h2.7l.4-3h-3.1V9.2c0-.9.3-1.5 1.6-1.5h1.7V5.1c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.2V11H8v3h2.4v8z"/></svg>
          </a>
          <a href="https://x.com/mapengoinnovations" class="social-link" aria-label="Twitter" target="_blank" rel="noopener">
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.9 2h3.7l-8.1 9.2L24 22h-7.5l-5.9-7.7L3.8 22H0l8.7-9.9L0 2h7.7l5.3 7 5.9-7zM17.6 20h2.1L6.6 3.9H4.4z"/></svg>
          </a>
          <a href="https://instagram.com/mapengoinnovations" class="social-link" aria-label="Instagram" target="_blank" rel="noopener">
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 2h10a5 5 0 015 5v10a5 5 0 01-5 5H7a5 5 0 01-5-5V7a5 5 0 015-5zm0 2a3 3 0 00-3 3v10a3 3 0 003 3h10a3 3 0 003-3V7a3 3 0 00-3-3H7zm5 3.5A5.5 5.5 0 1112 18.5 5.5 5.5 0 0112 7.5zm0 2A3.5 3.5 0 1012 16.5 3.5 3.5 0 0012 9.5zm6.2-3.3a1.2 1.2 0 11-2.4 0 1.2 1.2 0 012.4 0z"/></svg>
          </a>
          <a href="https://tiktok.com/@mapengoinnovations" class="social-link" aria-label="TikTok" target="_blank" rel="noopener">
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M15.5 3c.5 1.6 1.7 2.8 3.3 3.3v2.6a8.2 8.2 0 01-3.3-.9v6.1a5.1 5.1 0 11-5.1-5.1c.3 0 .5 0 .8.1v2.8a2.4 2.4 0 00-.8-.1 2.3 2.3 0 102.3 2.3V3h2.8z"/></svg>
          </a>
        </div>
      </div>

      <!-- Services column -->
      <div class="footer-col">
        <h4 role="heading" aria-level="2">Services</h4>
        <ul class="footer-links">
          <li><a href="${BASE}services/#web-development" class="footer-link">Web Development</a></li>
          <li><a href="${BASE}services/#mobile-apps" class="footer-link">Mobile Apps</a></li>
          <li><a href="${BASE}services/#ui-ux-design" class="footer-link">UI/UX Design</a></li>
          <li><a href="${BASE}services/#ecommerce" class="footer-link">E-Commerce</a></li>
          <li><a href="${BASE}services/#cloud-hosting" class="footer-link">Deployment &amp; Launch</a></li>
          <li><a href="${BASE}services/#maintenance-support" class="footer-link">Maintenance &amp; Support</a></li>
        </ul>
      </div>

      <!-- Company column -->
      <div class="footer-col">
        <h4 role="heading" aria-level="2">Company</h4>
        <ul class="footer-links">
          <li><a href="${BASE}about/" class="footer-link">About Us</a></li>
          <li><a href="${BASE}work/" class="footer-link">Our Work</a></li>
          <li><a href="${BASE}technologies/" class="footer-link">Technologies</a></li>
          <li><a href="${BASE}pricing/" class="footer-link">Pricing</a></li>
          <li><a href="${BASE}blog/" class="footer-link">Blog</a></li>
          <li><a href="${BASE}careers/" class="footer-link">Collaboration</a></li>
        </ul>
      </div>

      <!-- Contact column -->
      <div class="footer-col">
        <h4 role="heading" aria-level="2">Contact</h4>
        <div class="footer-contact-item">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
          <a href="mailto:info@MapengoInnovations.co.za">info@MapengoInnovations.co.za</a>
        </div>
        <div class="footer-contact-item">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.86 9.56 19.79 19.79 0 01.81 3.18 2 2 0 012.8 1h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L7.09 8.91a16 16 0 006 6l.96-.96a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg>
          <span>+27 66 552 0197</span>
        </div>
        <div class="footer-contact-item">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
          <span>South Africa &mdash; Online &amp; Remote</span>
        </div>
        <a href="${BASE}contact/" class="btn btn-outline-accent btn-sm" style="margin-top:var(--space-4)">
          Get in Touch &rarr;
        </a>
      </div>
    </div>
  </div>
</div>

<!-- Footer bottom bar -->
<div class="container">
  <div class="footer-bottom">
    <p>&copy; ${new Date().getFullYear()} Mapengo Innovations &middot; Johannesburg, South Africa &middot; All rights reserved.</p>
    <nav class="footer-legal" aria-label="Legal">
      <a href="${BASE}legal/privacy.html">Privacy Policy</a>
      <a href="${BASE}legal/terms.html">Terms of Service</a>
      <a href="${BASE}legal/cookies.html">Cookie Policy</a>
      <a href="${BASE}legal/refunds-and-cancellations.html">Refunds</a>
      <a href="${BASE}legal/company-information.html">Company</a>
      <a href="${BASE}legal/paia-manual.html">PAIA</a>
      <a href="${BASE}legal/security.html">Security</a>
    </nav>
    <button class="back-to-top" id="back-to-top" aria-label="Back to top">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="18 15 12 9 6 15"/></svg>
    </button>
  </div>
</div>`;
  }

  /* ── WhatsApp FAB ───────────────────────────────────────── */
  var WHATSAPP_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.126.558 4.122 1.532 5.855L.057 23.491a.75.75 0 0 0 .918.919l5.744-1.506A11.943 11.943 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22a9.944 9.944 0 0 1-5.13-1.42l-.368-.215-3.41.894.911-3.318-.237-.385A9.944 9.944 0 0 1 2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/></svg>';

  function buildWhatsAppButton() {
    return '<a'
      + ' id="whatsapp-icon"'
      + ' href="https://wa.me/27665520197"'
      + ' target="_blank"'
      + ' rel="noopener noreferrer"'
      + ' aria-label="Chat on WhatsApp"'
      + ' title="Chat on WhatsApp"'
      + '>' + WHATSAPP_SVG + '</a>';
  }

  /* ── Cookie Banner ──────────────────────────────────────── */
  function buildCookieBanner() {
    return `
<div class="cookie-banner" id="cookie-banner" role="dialog" aria-label="Cookie consent">
  <p class="cookie-text">
    We use cookies to enhance your experience. By continuing, you agree to our
    <a href="${BASE}legal/cookies.html">Cookie Policy</a>.
  </p>
  <div class="cookie-actions">
    <button class="btn btn-ghost btn-sm" id="cookie-decline">Decline</button>
    <button class="btn btn-primary btn-sm" id="cookie-accept">Accept</button>
  </div>
</div>`;
  }

  /* ── Skip link ──────────────────────────────────────────── */
  function injectSkipLink() {
    const skip = document.createElement('a');
    skip.href = '#main-content';
    skip.className = 'skip-link';
    skip.textContent = 'Skip to main content';
    document.body.insertBefore(skip, document.body.firstChild);
  }

  /* ── Mobile nav overlay styles (injected once) ──────────── */
  function injectOverlayStyles() {
    const style = document.createElement('style');
    style.textContent = `
      .mobile-nav-overlay {
        display: none;
        position: fixed;
        inset: 0;
        background: transparent;
        z-index: 2999;
        opacity: 0;
        pointer-events: none;
      }
    `;
    document.head.appendChild(style);
  }

  /* ── Inject into DOM ───────────────────────────────────────
     The header is drawn the moment this script runs (the script sits right
     after <header id="site-header"> and is not deferred), so there is never
     an empty bar while the page loads. */
  (function drawHeader() {
    var headerEl = document.getElementById('site-header');
    if (headerEl) {
      headerEl.classList.add('header-transparent');
      headerEl.innerHTML = buildHeader();
    }
  })();

  /* Instant navigation: the browser prepares the next page while the pointer
     is still on the link, and the page swap is a cross-fade, never a blank. */
  (function speculate() {
    try {
      if (!HTMLScriptElement.supports || !HTMLScriptElement.supports('speculationrules')) return;
      var sr = document.createElement('script');
      sr.type = 'speculationrules';
      sr.textContent = JSON.stringify({
        prerender: [{ where: { and: [{ href_matches: '/*' }, { not: { selector_matches: '[target=_blank], [href*="#"]' } }] }, eagerness: 'moderate' }]
      });
      document.head.appendChild(sr);
    } catch (e) { /* progressive enhancement only */ }
  })();

  document.addEventListener('DOMContentLoaded', function () {
    const footerEl = document.getElementById('site-footer');
    const mainEl   = document.querySelector('main');

    if (footerEl) {
      footerEl.innerHTML = buildFooter();
    }

    if (mainEl && !mainEl.id) {
      mainEl.id = 'main-content';
    }

    injectSkipLink();
    injectOverlayStyles();

    const bannerWrapper = document.createElement('div');
    bannerWrapper.innerHTML = buildCookieBanner();
    document.body.appendChild(bannerWrapper.firstElementChild);

    const waWrapper = document.createElement('div');
    waWrapper.innerHTML = buildWhatsAppButton();
    document.body.appendChild(waWrapper.firstElementChild);
  });
})();
