# Madya Swa Nyuku Pest Control: recovery record

Recovered on 2026-12-27 (Phase 5.4). This folder is an archive of the standalone website built for the
client between 18 and 21 December 2026. It is not part of the company site and is not linked from it.

## Where it came from
- `/home/claude/mdsn-enh` in the Claude working environment (71 files, last edited 21 Dec 17:50). It had never been
  committed anywhere. The `pest-control` branch holds only the case-study page, the estimator and screenshots.
- The client's original site is the separate repository `Nhlobo/MADYASWANYUKU` (last commit "Delete CNAME", 2026-02-19).
  `media/fill.mp4` is the same 6,993,106-byte file as `fill.mp4` and `hero.mp4` there.
- `tools/` holds the generator scripts (`gen_pest4.py` built the pages; `index.html` was edited by hand after the last
  run, so regenerating would overwrite later changes), the screenshot script and the audit script.

## Evidence for the design
- Palette in `styles.css`: red `#d7261e` (hover `#b81d16`), ink `#14161a`, paper `#f4f3ee`, white, rule `#d9d7ce`,
  WhatsApp green `#12804c`. Square corners (`border-radius:0`). Light theme.
- The red follows the client's own logo (`media/logo.png`, dominant colour about `#C82020`).
- The original client site used blue (`#120FEE`) and a different layout; the red-and-white identity is the enhancement.

## What was verified in Phase 5.4
- `tests/pest-rules.test.js`: 15 of 15 pass; `pest-rules.js` is byte-identical to the copy on the `pest-control` branch.
- Pages `index`, `about`, `contact`, `pricing`: no JS errors, no overflow at 1440, 768, 390 and 320, one `h1` each.

## Unfinished (found, not fixed)
1. `privacy-policy.html` and `terms.html` are the client's original pages: they request `/style.css` (404 here), use
   Arial on grey, and load Font Awesome and Poppins from CDNs. They were never given the red/white design.
2. No separate services or pests page; the pest library is a tile section on the home page (`tiles.js`).
3. Contact form posts to a Formspree endpoint (`xwpkkvnk`) that has not been confirmed as the client's own or tested with a real submission.
4. Not tested: real devices, screen reader, a real WhatsApp hand-off, the contrast of every state.
5. The `pest-control` branch case study says 18 case studies and "Delivered: Redesign + price estimator". Whether the
   client adopted the redesign is not recorded anywhere I could find, and `docs/portfolio-audit.md` counts 13 template
   pages. The wording needs an owner decision before the case study is linked.
6. Prices are from the client's published price list at the time (December 2026) and need the client's confirmation before use.

## Phase 5.5 decision: what is public and what is not
- The unfinished archive was removed from the published tree. It is preserved in git history (commit `0d854de`, merged as `a645088`) and on the `pest-control-recovery` and `pest-control` branches.
- Only reviewed files are published, as a labelled, noindex demonstration at `work/madya-swa-nyuku/` (home, pricing, about, contact, privacy, terms).
- The estimator rules are shared: the demo loads `assets/js/pest-rules.js`, the same file tested by `tests/pest-rules.test.js`.
- The contact form no longer posts to Formspree. It validates, then prepares a WhatsApp message for the visitor to send. Nothing is sent from the page.
- The two legal pages now use the site design. The company's text is unchanged, with a review notice, and the email and street address were left out because the company's own pages disagree (email `...kubs.com` or `...kabs.com`; Protea Glen Extension 28 or 29).
- Still open: client confirmation of prices, email address, street address and the Formspree account; client and lawyer review of the legal text (it mentions cookies, payments and encryption that this demonstration does not use); real-device, screen-reader and real WhatsApp tests.
