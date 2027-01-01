# Phase 5.8: Juta Daco Construction and Madya Swa Nyuku

Scope: the two delivered client websites (`work/juta-daco/`, `work/madya-swa-nyuku/`) and their case studies (`work/projects/construction.html`, `work/projects/madya-swa-nyuku.html`). Crime Solution, Kutlwano & Associate, the concepts and the Mapengo home page are untouched. The Work page has one correction: the two card thumbnails now show the final sites.

Starting point: `main` at `dda01ce885eb316358d54eb65ff41a11b18e3de6`. Branch: `phase-5-8-premium-client-sites`.

## Two separate design systems

| | Juta Daco Construction | Madya Swa Nyuku Pest Management |
|---|---|---|
| Idea | Site-hoarding poster: condensed type, hard edges, hazard yellow only where a customer should act | Facilities-management brand: calm charcoal grounds, warm sand reading areas, red reserved for actions |
| Palette | ink #131415, coal #1B1D1F, steel #3A3D40, stone #C9CBCC, paper #ECEBE8, hazard #FFC107 | charcoal #14161A / #1B1E23 / #262A31, sand #F2EEE7, bone #E7E0D4, brand red #D7261E, sage #7EA08B |
| Type | Anton (display) + Inter (body), self-hosted WOFF | Fira Sans 600/700/800 (headings) + DM Sans 400/500/700 (body), self-hosted WOFF, SIL OFL licences in `fonts/` |
| Shape | Square corners | 10 to 14 px rounded corners |
| First screen | Headline left, photo mosaic of three company photos right | Headline left, two real technician frames right |
| Signature | Yellow caption tabs, numbered steps, contact bar | Photo tiles with price chips, process section with footage hotspots |

The two case studies follow the same split: Juta Daco is dark with full-bleed photography, numbered "sheets" and a yellow fact band; Madya is light and editorial on sand, with a red accent and softly rounded imagery. Neither uses a browser or phone mockup frame from the other; Juta Daco shows flat screenshots with hairline borders, Madya shows rounded phone frames.

## Figma

Not completed in this phase. The Figma MCP call limit for the Starter plan was reached before any new frames could be written, so **no Phase 5.8 Figma frames exist**. File `C7AAveGZm55STf59rN0xRD` still holds the earlier-direction frames (Juta Daco desktop and mobile, a Madya page). They do not reflect the final designs and should not be presented as such. The design-system tables above are the current specification; the coded sites are the source of truth. The empty file `TfwE2XS2D73wj8NBQwliGT` from an earlier phase can be deleted.

The UI reference screenshots mentioned in the brief were never available in this session and were not reviewed.

## Image sources and licences

All photographs are the clients' own. No stock photography was added; the network allowlist blocked image hosts, so additional licensed photography could not be downloaded.

Juta Daco (`work/juta-daco/img/`): 23 photographs copied from the client repository `Nhlobo/Juta_Daco_Contruction`, plus seven paint-tin product pictures (`paint-*.webp`) and `logo.png` from the same repository. Licence: supplied by the client for their own website. Best native sizes: house 1156x521, yard 1480x720, street and hero-wall 960x720. Nothing is shown above its native size in the hero.

Madya (`work/madya-swa-nyuku/img/`):
- `tech-2/10/18/26.webp`: frames from the company's own footage `media/fill.mp4` (478x850 portrait). Company material.
- `ant`, `roach`, `termite` (`*.webp`): byte-identical to images on the client's original site. **Licence unknown; confirm with the client before relying on them.**
- `rodent.webp` (392x220), `weed.webp` (375x249): provenance to be confirmed with the client.
- Logo: the company's own.
The company photographs are only 478 px wide, so the first screen shows them as two modest portrait frames rather than a stretched full-bleed banner. Larger photographs from the company would be the single biggest improvement to the Madya first screen.

## Destinations

| | Juta Daco | Madya |
|---|---|---|
| Original client website | Repository `Nhlobo/Juta_Daco_Contruction`, GitHub Pages address `nhlobo.github.io/Juta_Daco_Contruction/` (from its README). Page metadata refers to `www.JutaDacoConstruction.com`. Neither could be opened from the build environment. | Repository `Nhlobo/MADYASWANYUKU`; custom domain removed ("Delete CNAME", 19 Feb 2026). No public address confirmed. |
| Mapengo preview | `work/juta-daco/` in this repository (noindex) | `work/madya-swa-nyuku/` in this repository (noindex) |
| Deployed for the client | Not confirmed | Not confirmed |

The case-study buttons open the Mapengo preview and say so. No page claims the redesign replaced a live client site.

## Functionality kept and tested

- Juta Daco: navigation, menu, trade filter, lightbox, hover swap, paint ordering (province rules, delivery R200 / R450, R5 000 minimum outside Gauteng and Limpopo, shortfall message, WhatsApp link), 60 keyboard stops, reduced motion. `assets/js/jd-rules.js` and `order.js` are unchanged.
- Madya: navigation, pest drawer, quick price, estimator (prices unchanged in `assets/js/pest-rules.js`), form validation and WhatsApp hand-off, 39 keyboard stops, no non-GET requests.
- Repository checks: 73 node tests, link/meta checks (68 + 108), 70-page overflow scan, back-forward scan, service worker lifecycle (15 scenarios). All local.

## Responsive and performance (local only)

Screenshots at 1920, 1440, 1280, 1024, 768, 390, 360 and 320 px for both sites and both case studies are in `docs/screenshots/phase-5-8/`. No horizontal scroll at any of these. The first screen of both sites fits exactly at 21 viewport sizes, including landscape phones.

First-load weight, phone width, before scrolling, local server: Juta Daco home 0.39 MB, services 0.17 MB, projects 0.09 MB; Madya home 0.20 MB, pricing 0.12 MB, contact 0.11 MB. Production was not measured. Not tested: real devices, screen readers, Lighthouse.
