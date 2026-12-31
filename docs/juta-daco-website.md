# Juta Daco Construction: website showcase (Phase 5.7)

Status: **website showcase** in `work/juta-daco/`, noindex, labelled on every page as a Mapengo website showcase. Three pages: home, services, projects. The paint-order page is not redesigned and links to the live one.

## Process
1. Audit of the live code: `docs/ui-audit-delivered-work.md`.
2. Figma file "Mapengo Phase 5.7 - Juta Daco Construction website" (`C7AAveGZm55STf59rN0xRD`): token collection (7 colours, bound to fills), a desktop 1440 frame and a mobile 390 frame. Photographs are labelled slots, because the Figma connection cannot import images from this workspace.
3. HTML and CSS built from the Figma frames. Screenshots: `docs/screenshots/phase-5-7/` (`jd-*`, `figma-jd-*`).

## Design decisions
- Tokens: ink `#131415`, coal `#1B1D1F`, steel `#3A3D40`, stone `#C9CBCC`, paper `#ECEBE8`, hazard yellow `#FFC107` (the company's existing yellow).
- Type: Anton for headings, Inter for text, both self-hosted from OFL-licensed files (subset, WOFF). No third-party font or script hosts.
- Square corners, full-bleed photographs, numbered service index, one dominant action (WhatsApp quote), phone and email beside it.
- The client's logo is black on transparent, so it sits on a white plate.

## What was preserved
All seven services and their descriptions, the seven FAQ answers, the three values, both phone numbers, email, WhatsApp number, registration number, and the live paint-order, privacy and terms pages (linked, not copied).

## What was deliberately left out
The testimonial and the "86 projects" and "13 years" counters, until the owner confirms them.

## Photograph provenance
All 23 photographs come from the `images/` folder of the client's public site repository (the client's own project photographs), converted to WebP. Photographs that are visibly rotated were not used. No stock photography was added.

## Checks (local, desktop browser only)
21 page-and-width combinations (3 pages at 1440, 1280, 1024, 768, 390, 360, 320): no horizontal overflow, no broken images, no console errors, no 4xx, one h1 per page, no unnamed links or buttons. Keyboard: 60 tab stops on the home page, each with a visible focus indicator. Mobile menu opens, closes with Escape and returns focus. Projects filter works and announces the count. Reduced motion turns transitions off. Automated: `tests/juta-daco-redesign.test.js`.

## Not done
Real phones, screen reader, production, the order-paint page, blog and legal pages, copy review by the client, written approval of the direction.

## Owner decisions
1. Approve the direction, or ask for changes.
2. Confirm the testimonial, project count and years of experience before they appear.
3. Decide whether this site should be handed to the client for their own domain (that is a change in the client's own repository).
4. Share the Crime Solution and Kutlwano screens or code to audit them properly.

## Update (final-site pass)

The site now reads as the final public website: no banner, no credit line, no sample wording. Header logo resized, hero fits the viewport at 1440, 1280, 1024, 768, 390, 360 and 320 px. Added order-paint, privacy and terms pages in the same UI (the old external pages are no longer linked). The case study no longer embeds the calculator.
