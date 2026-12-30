# Figma and design workflow (updated Phase 5.7)

## Connection result
Figma is connected (plan: Nhlobo Mathebula's team, tier **starter**, role admin, seat type **View**). Tested with real calls in Phases 5.6 and 5.7.

| Capability | Result |
|---|---|
| `whoami` | Works |
| Create a design file | **Works.** Phase 5.7 file: "Mapengo Phase 5.7 - Juta Daco Construction redesign", key `C7AAveGZm55STf59rN0xRD` (https://www.figma.com/design/C7AAveGZm55STf59rN0xRD) |
| Create a session | Works |
| Write layers with the Plugin API (`use_figma`) | **Works.** Built a token collection "JD tokens" (7 colours, bound to fills), a desktop 1440 home frame (1440 x 3567) and a mobile 390 home frame (390 x 1913), all in auto-layout |
| Screenshot of a node | Works. Both frames were inspected |
| Place photographs into frames | **Not possible from here.** The Plugin API in this connection cannot create image fills, and the workspace cannot download images into Figma. Photo areas are labelled slots naming the real file (for example `hero-wall.webp`) |
| HTML-to-Figma capture | Upload from this sandbox is blocked (403), so not used |
| Download Figma screenshots by URL | Blocked from the shell; screenshots were saved from the tool's own result. The desktop screenshot is a reduced-size render (646 px wide) |
| Generative tools (image, vector, shaders) | Not used; they consume Figma AI credits |
| Components and variants, Dev Mode, Code Connect, branches | Not built or tested. The frames use plain auto-layout, not components |

## Salon artefacts removed (Phase 5.7)
The rejected salon design was deleted from the Phase 5.6 file (`TfwE2XS2D73wj8NBQwliGT`): the frame and the "Velour tokens" collection. The file is now empty. Its name still says "Velour Studio salon concept" and cannot be changed or the file deleted from this connection. **Please delete or rename that empty file in Figma.**

## Honest scope
Figma holds the design for **one** project (Juta Daco home, desktop and mobile). It is a structural design record with photo slots, not a finished component library. Services and projects pages were designed directly in code from the same tokens. No other project has a Figma design.

## Rule: Figma never blocks the work
If Figma cannot do something, work continues in code. No design is called a Figma design unless a file link exists and has been opened.

## Workflow used
1. Audit the existing pages (`docs/ui-audit-delivered-projects.md`).
2. Project-specific tokens in Figma variables and as CSS custom properties. Tokens are never shared between projects.
3. Frames in Figma (desktop and mobile), checked by screenshot.
4. HTML and CSS built from the frames, mobile and desktop.
5. Browser tests at 1440, 1280, 1024, 768, 390, 360 and 320 px; keyboard, focus and reduced-motion checks.
6. Before and after screenshots in `docs/screenshots/phase-5-7/`.

## Still needed from the owner
- The UI reference screenshots mentioned in the Phase 5.7 brief and in Phase 5.5 have not arrived in any message. The design was made from the written brief only. Please send them if you want the direction compared against them.
