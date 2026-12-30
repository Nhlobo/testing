> **Update, Phase 5.7:** the salon concept discussed below was rejected by the owner and removed. Mentions of it here are history, not current content.

# Phase 5.5 closeout findings

Starting main: `a64508836c4cbbae039052a154e884b2bd71fec5`. All checks below ran **locally** against this branch. **Production (Render) could not be verified**: the host is unreachable from the test environment (proxy 403), so nothing here says anything about the live site.

## 1.1 Merge verification
PR #151 merged as `f7f3f31`, PR #152 as `a645088`. `sw.js` on main is v14. Recovered Pest Control files (`assets/img/cases/pest-control/`, `assets/js/pest-*.js`, `tests/pest-rules.test.js`, the case study) are present on main.

## 1.2 Audit results
| Area | Result |
|---|---|
| Internal links, assets | 37 pages, 111 checks, 0 dead links, 0 broken images (66 pages crawled) |
| Duplicate or conflicting projects | Found and fixed: the field-service concept sat at `pest-control.html`. Now `field-service-platform.html`; the old URL is a noindex redirect stub |
| Counts and labels | Work page "4 systems and websites", homepage "18 case studies", About "four delivered projects"; covered by `tests/madya-integration.test.js` |
| SEO | Madya case study had no description or canonical; added. Sitemap updated. Demo pages are noindex |
| Public exposure | `recovery/` archive was being served publicly; removed from the published tree (kept in git history and branches) |
| Overflow | None at 320 to 1440 px on the pages crawled, salon and Madya demo included |
| Keyboard and focus | No tab stop without a focus indicator on the salon and Madya contact page |
| Contrast | Salon palette computed: body text 5.6:1 or higher; disabled days are 3.4:1 (disabled controls are exempt) |
| Reduced motion | Rules present on salon and Madya demo |
| Service worker | 15 of 15 lifecycle scenarios pass (install, upgrade v13 to v14, offline, trim, no POST caching) |
| Forms | Site form checks pass with mocked network. Madya and salon forms send nothing |
| Unit tests | 63 of 63 pass |
| Browser console | No JS errors; only request failure is the intentional `salon/photos/hero.jpg` placeholder |

Not done and not claimed: screen-reader testing, real-device testing, Lighthouse, a real WhatsApp hand-off, production checks.

## Owner decisions still needed
1. Warranty (14 days) versus support (30 days) wording, support commitments, response times, ownership transfer.
2. Privacy, security-page and POPIA wording; analytics yes or no; Formspree and hosting-log handling.
3. Luxury Salon photographs, the R3,000 price, build times, the 50% deposit wording, hosting and specialist-partner claims.
4. Madya: confirm the email (the client's pages disagree) and street address (28 or 29), confirm prices, have the legal text reviewed, confirm or replace the Formspree endpoint, and say whether the demo stays public.
5. Whether any evidence of client adoption can be stated. None is claimed.
6. Confirm the delivered-project list is exhaustive.
7. Re-send the six reference screenshots; say whether to connect Figma.
8. Asset fingerprinting (a returning visitor can see stale CSS or JS once after a deploy) is not done.
