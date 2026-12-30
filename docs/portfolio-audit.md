# Portfolio audit, 22 December 2026

Source for this audit: the repository at `main` (commit 9e667ac) and the public repo Nhlobo/Crime-Solution.
The deployed Render site could not be fetched from the audit environment, so it was not compared directly.

## Counts (corrected Phase 5.6, updated Phase 5.7)
- Portfolio inventory: **4 delivered projects** (Crime Solution, Kutlwano & Associate, Juta Daco Construction, Madya Swa Nyuku Pest Control), **8 company product showcases** and **13 concept showcases**, 25 entries in total (Phase 5.7 removed the rejected salon concept, which was one of the earlier 14). The old homepage figure of 17 did not match any of these. 17 case-study pages = 4 delivered + 13 concepts. `tests/portfolio-counts.test.js` keeps the homepage, Work page, About page and sitemap consistent.
- 17 case-study pages exist in `work/projects/` (plus a redirect stub at `pest-control.html`), and 17 cards on the Work page link to them. Phase 5.5 added Madya Swa Nyuku Pest Control as the fourth delivered project (owner-confirmed classification) and renamed the field-service concept to `field-service-platform.html`. The single source of truth is now `data/portfolio.json`.
- 8 company solution showcase pages exist in `work/products/`.

## Case-study classification (reading from the repo; confirm or correct)
| Page | Treated as | Evidence found |
|---|---|---|
| crime-solution | Company-built system | Public repo Nhlobo/Crime-Solution is a front-end hackathon demo (HTML/CSS/JS). Page screenshots (25) and a 52.7 s recording exist. The TypeScript/Node/SQLite source and tests are not in any repository accessible to the audit. |
| kutlwano-associate | Client project | Private repo Nhlobo/kutlwanoassociate exists. Page deliberately shows no internals. |
| construction | Website project | Repos Nhlobo/Juta_Daco_Contruction (public) and Juta_Daco_Construction.1 (private). 13 screenshots on the page. |
| 13 concept pages (beauty-booking, blog, car-wash, catering, church, creche, dealership, learning-platform, field-service-platform (was pest-control), portfolio, restaurant, transport, weather) | Solution showcase | No screenshots. Text was template-generated. Some repos with related names exist (School_transport, Dealership, weather, blog, portfolio) but were not inspected. |

## Corrections made
- 13 template pages: "Impact" statements that claimed measured results ("raised utilization rates", "reduced no-shows") are now "Intended value" and worded as design intent. "Client profile" is now "Built for". "Delivery: Custom-built, end to end" is now "Format: Solution showcase". "Ownership: source code handed over" is now "Custom builds: source code and documentation handed over". "We implemented/developed/delivered" is now "We design and build".
- Homepage: counts corrected. The six featured cards now use the same titles and descriptions as the Work page. The card for Juta Daco Construction was titled "Construction Delivery Intelligence Platform". Section heading and intro no longer claim "real systems" or "outcome".
- Work page: "What we build" section across websites, web apps, mobile, enterprise, business systems, AI and automation, commerce and integrations. Each case card shows its type.
- Product showcases: added South African context and technology direction to all eight.

## Claims on Crime Solution that still need evidence
42 automated tests; 16 live checks; five phones (the recording is described as four phones); 97% line and 87% branch coverage; 696 ms and 1.5 s sync timings; three privacy leak checks; Node 22, SQLite and zero runtime dependencies; external penetration test (stated as future). No test output, coverage report or source for these is in the repositories accessible to this audit.
