# Phase 5.7 closeout

Starting commit: `d25e7ec300bf69eb3c370c5764a94683d44a7420` (merge of PR #154).

## Done
1. **Salon removed**: `work/salon/` (HTML, CSS, JS, SVG), `work/projects/luxury-salon.html`, `assets/js/sl-demo.js`, `assets/img/cases/salon/`, `tests/salon-*.test.js`, salon screenshots, `docs/salon-image-sources.md`, and the Figma frame and tokens. Links removed from the Work page (card and capability list), sitemap and technologies page; salon CSS removed from `assets/css/cases.css`. A test fails if any public file mentions the salon again.
2. **Counts**: 4 delivered, 8 product showcases, 13 concept showcases (below), kept in one file, `data/portfolio.json`, that tests check the pages against.
3. **Catalogue**: six categories added (A6, B15, C13, C14, D7, D8, D9), per-entry sources with dates, priority reasons, divergent market estimates shown side by side.
4. **Figma-led UI programme**: audit of all four delivered systems and websites; Juta Daco Construction website built from a Figma design, shown as its own case study.

## Counts after removal (from `data/portfolio.json`)
4 delivered + 8 product showcases + 13 concept showcases = 25 entries. 17 case-study pages (4 + 13). The salon was one of the earlier 14 concepts. The "Beauty Services Marketplace" concept (`beauty-booking.html`) is a different, earlier concept with no salon code, so it was kept.

## Limits
Local tests only. Production (Render) is not reachable from this workspace and was not checked. No real-device, screen-reader or Lighthouse testing.
