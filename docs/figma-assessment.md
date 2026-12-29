# Figma and design workflow (updated Phase 5.6)

## Connection result (28 December 2026)
Figma connected during Phase 5.6 and was tested with real calls.

| Capability | Result |
|---|---|
| `whoami` | Works. Plan: Nhlobo Mathebula's team, tier **starter**, role admin, seat type **View** |
| Create a design file | **Works.** File "Mapengo Phase 5.6 - Velour Studio salon concept", key `TfwE2XS2D73wj8NBQwliGT` (https://www.figma.com/design/TfwE2XS2D73wj8NBQwliGT) |
| Create a session | Works |
| Write layers with the Plugin API (`use_figma`) | **Works.** Built the salon desktop frame (node `2:13`, 1440 x 1911) with 8 colour variables (collection "Velour tokens", bound to fills), auto-layout sections, an SVG hero in an arch, six swatches, a menu excerpt and a booking summary |
| Screenshot of a node | Works; the result was inspected and a defect (default white fills on auto-layout frames) was found and fixed |
| HTML-to-Figma capture (`html_to_figma`) | Issued an upload URL, but the POST from this sandbox was **blocked (403, host mcp.figma.com not allowed)**, so no HTML was imported that way |
| Download of Figma screenshots by URL from the shell | Blocked (host not allowed); the screenshot was saved from the tool's inline image instead |
| Generative tools (image, vector, plugins, shaders) | Not used; they consume Figma AI credits |
| Dev Mode, Code Connect, branches, library search | Not tested. Branching needs an Organization or Enterprise plan, so it is not expected on Starter |

Honest scope: the Figma file contains **one** desktop frame for the salon (header, hero, shade card, menu excerpt, booking summary). It has no mobile frame, no components or variants, and no other project. It is a reference built from the code, not a design that preceded the code.

Figma AI credits were not used.

## Rule: Figma never blocks the work
If Figma is unavailable or a limit is hit, work continues in code. No design is described as a Figma design unless a file link exists and has been opened.

## Code-first workflow used in Phases 5.5 and 5.6
1. Define project-specific design tokens as CSS custom properties (the salon has bone, fig, clay and sage; Madya has red, ink and paper). Tokens are never shared across showcases.
2. Draw artwork as original SVG (the salon hero is `work/salon/hero-art.svg`).
3. Build the responsive layout in HTML and CSS, mobile first.
4. Build the interaction as a working HTML and JavaScript prototype with the rules in pure, tested functions (`booking-rules.js`, `pest-rules.js`).
5. Screenshot at 1440, 1280, 1024, 768, 390, 360 and 320 px and compare, then refine.
6. Check focus, contrast, reduced motion and overflow with scripted browser tests.

## If Figma is connected later
- Use it for complex layout exploration and design-system work, reading variables into per-project tokens.
- Compare browser screenshots with frames and record differences.
- Keep small sites code-first.

## Still needed from the owner
- Re-send the six reference screenshots; they have not arrived in any message.
