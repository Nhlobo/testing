# Madya Swa Nyuku demonstration site: status (Phase 5.6)

Real company: **Madya Swa Nyuku Pest Control, Soweto**. The name, logo and original content are the client's. The demonstration at `work/madya-swa-nyuku/` is a Mapengo website redesign. It is noindex, labelled on every page, not a live deployment, and sends nothing to the company.

## Checked in Phase 5.6 (local only)
| Item | Result |
|---|---|
| Home hero, logo, estimator, pricing page, contact journey | Render and work at 1440, 1280, 1024, 768, 390, 360 and 320 px; no overflow, no console errors, no failed requests |
| Estimator | Business size shows R700 on the home page; pricing page announces "Estimate, R850"; 15 rule tests pass |
| Contact form | Empty, bad phone, bad email and missing consent are each rejected with focus moved to the field; a valid entry shows "nothing has been sent" and a correct WhatsApp link; no non-GET request is made |
| Keyboard | 39 tab stops on the contact page, none without a focus indicator |
| Legal pages | Both carry the "not reviewed by the company or a lawyer" notice |
| Demonstration banner | Shortened to one sentence plus a case-study link so it no longer takes three lines on desktop |

## Provenance of media
- `logo.png`, `fill.mp4`, `poster.jpg`, `frames/job-*.jpg`: client's own logo and footage from the original Madya site repository.
- `pests/ant.jpg`, `roach.jpg`, `termite.jpg`: byte-identical to images on the client's original site (`ant-infestation-solutions`, `dead,cockcroach`, `Eco-friendly-termite-control-methods`).
- `pests/rodent.jpg`, `weed.jpg`: same pixel dimensions as `rodent control.jpeg` and `weed control.jpg` on the client's site; resized or recompressed copies.
- The licence of the third-party images on the client's original site is **not known**. They are used only because the client already published them. Confirm with the client.

## Outstanding (not invented, not resolved)
1. Email address: the client's pages disagree (`...kabs.com` and `...kubs.com`). Not published in the demo.
2. Street address: Extension 28 or 29. Shown only as "Protea Glen, Soweto".
3. Prices: need client confirmation.
4. Legal text: restyled but unchanged; needs company and legal review (it mentions cookies, payments and encryption the demo does not use).
5. Contact form: not connected to the client's account. The original Formspree endpoint is unconfirmed and is not used.
6. Image licences (above).
7. Not tested: real phones, a screen reader, a real WhatsApp hand-off, production.
8. No evidence is claimed that the client adopted this redesign or that it is deployed.
