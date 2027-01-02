# Product showcase audit

Scope: the Work page and the eight company product showcases. Inspected on a local static server with Chromium at 1440 x 900 (interface renders) and the five target widths.

## What existed

- Each product page embedded an interactive application in an iframe (`work/products/preview/<slug>.html`, 780 px tall) built from `assets/js/pv/*` and `assets/css/pv.css`, with an "Open the preview full screen" link and a "Try it in the preview" list.
- The Work page card and meta text called the products "interactive previews".
- Product records in `work/data/products.json` all have status `concept`, every link `null`, and an empty `screenshots` list.
- Product documentation pages linked to the full-screen preview and called it the "implemented preview".

## Findings

| Area | Finding | Action |
| --- | --- | --- |
| Architecture | The company site ran eight application shells, which is the opposite of the intended separation. | Embedded previews removed. Sources moved to `design-concepts/` (not linked, disallowed in `robots.txt`). |
| Honesty | "Interactive preview" and "implemented preview" read as a working product. | Replaced by a labelled design concept with synthetic data. |
| Defect | Business Intelligence, Regions view threw `Cannot read properties of undefined (reading 'rev')` when no region was selected, and showed "This view could not be displayed." | Fixed in `design-concepts/pv/bi.js`. The shell now logs the error to the console. |
| Weak screen | Business Intelligence Regions shows the same +9.0% growth for every region, which is a synthetic-data shortcut. | Not used as a showcase screen. The Forecast screen is used instead. |
| Payload | One iframe per page loaded 40 to 70 KB of script plus CSS on the company site. | No application script on product pages. Only `showcase.js` (1 KB). |
| Assets | `screenshots` empty, no captured imagery. | 32 browser renders captured at device scale 3 and stored with masters and responsive variants. |

## Distinctness of the eight interface directions

Each concept already has its own layout and palette. They were reviewed, not restyled.

| Product | Layout | Visual direction |
| --- | --- | --- |
| Enterprise AI and automation | Dark three-pane review workbench with a workflow canvas | Charcoal with blue confidence indicators |
| ERP and operations | Light left-rail navigation with a record-centred lifecycle strip | Warm amber on white |
| Cybersecurity and digital trust | Light investigation workspace with a correlation graph and timeline | Calm navy, red used only for risk |
| Business intelligence | Top-tab analytical reports with scenario sliders and a chart | Teal on cool grey |
| Industrial and supply chain | Dark site schematic with an inspection panel | Black and orange, dense |
| Fintech and payments | Top-tab ledger with monospaced figures | Green on white, labelled test environment |
| Healthcare administration | Calendar and record views with role-dependent visibility | Soft teal, synthetic identifiers only |
| Agriculture, energy, infrastructure | Schematic site map with a monitoring side panel | Sand and field green |

## Limits of this phase

The concept screens are the existing interface work, captured at high resolution and presented honestly. This phase did not redesign the eight interfaces; that belongs in each product's own repository once it exists. Table-heavy screens such as the BI forecast are intentionally plain and are the first candidates for richer charts (see `docs/independent-products.md`).
