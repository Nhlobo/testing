# UI audit of the four delivered projects (Phase 5.7)

Scope of evidence. **Juta Daco Construction**: the public repo `Nhlobo/Juta_Daco_Contruction` was cloned and all eight pages were read and rendered. **Madya Swa Nyuku**: the demonstration site in this repository was read and tested in Phases 5.4 to 5.6. **Crime Solution** and **Kutlwano & Associate**: audited only from the case-study pages and screenshots in this repository. Their source is not available here, so the notes below are hypotheses until the owner shares screens or code.

## Rule for all four
Each project gets its own identity. No shared sidebar, hero, card style, palette or type. Working logic is never removed to improve looks.

| | Juta Daco Construction | Madya Swa Nyuku Pest Control | Kutlwano & Associate | Crime Solution |
|---|---|---|---|---|
| Users | Homeowners, builders asking for quotes | Soweto homes, schools, businesses | Attorneys, experts, referrers, staff | Residents, watch groups, police partners |
| Direction | Structural, confident, photo-led. Charcoal, concrete grey and the company's safety yellow. Anton headings, numbered service index | Keep the company's red, ink and paper. Practical, loud, price-first. Polish only | Calm, precise, information-rich. Navy and warm paper, dense but legible tables, strong hierarchy | Urgent and legible. Map-first on mobile, high-contrast alert states, one dominant report action |
| What must be kept | Paint-order flow and rules, contact details, services, FAQ, values, logo | Estimator rules (15 tests), prices as published, logo, red identity, noindex and honesty banner | Data layer, roles, case and report logic, security interaction patterns | Reporting flow, status model, approved public-safety claims |
| Pages needing work | Home, services, projects (done in this PR), order-paint, blog, legal | Separate pests page, real photographs, confirmed prices | Case list, appointment, document vault, report status | Report, live status, partner view |
| Status | **Figma-designed website, built in this PR** | Demo exists; follow-ups open | Not started | Not started |

## Juta Daco: what the audit found (current live code)
- Home counters show "0" until a script runs (the screenshot shows 0 and 0).
- Hero tagline is pale grey over a darkened photograph and is hard to read.
- Cookie notice sits over the hero photograph.
- The about section uses four small icons that carry little meaning; the services list is seven boxes beside one photograph.
- FAQ answers are cut off in the closed state on desktop.
- The footer holds a contact form with very low contrast.
- A testimonial is shown ("James Moyo"). Its source is unverified, so it was not carried into the website.
- Counters "86 projects" and "13 years" are unverified. The registration number reads 2018, so "13 years" needs the owner's confirmation.
- Fonts and icons load from Google Fonts and cdnjs.

## Why Juta Daco first
Its code is public so the real pages could be read, its photographs are the client's own, it has the clearest visual gap, and the other two private projects cannot be audited from here. Madya was already given a reviewed demonstration in Phase 5.5.
