# Content and code cleanup: Juta Daco and Madya Swa Nyuku

Base: `main` at `886af4306b2d8bb3b0bc6093227fc226a4975d47` (PR #159 merged). Branch `phase-5-9-content-cleanup`.

## Destinations used by "View Their Website"

Both buttons open in a new tab with `target="_blank" rel="noopener noreferrer"`. There are no iframes and no link to an internal copy.

| Case study | Destination | Where it comes from |
|---|---|---|
| Juta Daco Construction | https://nhlobo.github.io/Juta_Daco_Contruction/ | Published-site badge in the client repository README |
| Madya Swa Nyuku Pest Control | https://nhlobo.github.io/MADYASWANYUKU/ | The GitHub Pages address supplied by the owner; the custom domain is disconnected |

Neither address could be opened from the build environment (outbound requests are blocked), so **reachability is not verified**. The Madya repository's custom domain file was deleted on 19 Feb 2026, so the domain may no longer point at the site. The owner should click both buttons after deployment.

## Madya "broken CSS"

The client's original site has no external stylesheet to break: each page carries its own inline `<style>`, and its only external dependencies are Google Fonts and Font Awesome CDN links. The live address could not be reached, so that version could not be inspected.

The copy in `work/madya-swa-nyuku/` loaded `styles.css` from a fixed URL. The service worker serves assets stale-while-revalidate, and HTML is refreshed first. After the Phase 5.8 redesign shipped, a returning visitor therefore received the new markup with the previously cached stylesheet for the first view, which renders as broken styling. This could not be reproduced on a clean profile, so it is the most likely cause, not a confirmed one.

Fix: stylesheet and script URLs of both client sites carry a version (`?v=20270101`), and the service worker version moves from v14 to v15 so old caches are dropped. A test now requires the versioned stylesheet link on every client page.

## Code cleanup

- Removed `bugs.js` (a procedural drawn-pest renderer no longer used, since the tiles are photographs) and its script tags; removed the canvas branch from `tiles.js`.
- Removed unused files: `img/tech-2.webp`, `media/frames/`, `media/pests/` (derived WebP versions are in `img/`; the originals remain in the client repository), and Juta Daco `img/paving-slab.webp`.
- Renamed `demo-form-note` to `form-note`; removed a leftover inline style class.
- Removed the unused status-table styles from both case-study stylesheets.
- Replaced the empty-source lightbox image with a valid placeholder.

## Wording

Both case studies were rewritten section by section. The "Where to see it" sections and all preview, hosting and testing-environment wording were removed. "Pest management" became "pest control" across the Madya case study and site, and the Madya home screenshots were retaken for that wording only.

## Audit result

Searched the Madya and Juta Daco sites and both case studies (HTML, CSS, JavaScript, text, metadata, comments) for references to AI tools, generator metadata, placeholder or development text, tool branding and Mapengo attribution. No AI-tool references or generator tags were found. The "three small square boxes" could not be identified from this description; nothing matching was found in these files. A test now fails if such references appear.
