# ZETO Planet — Website Version 5

Complete static website (six pages), including all original images and author portrait from the supplied zp-004.zip.

## Changes
- Shared header and dark-green Ozazo AI copyright footer across every page.
- Solution page hero restored, using plain-text content from `data/solution.json`.
- Compact eight-idea ZETO framework added beneath Solution hero, with cards at least 50% shorter than Home. The illustration comes from `assets/zeto-planet.jpeg`.
- CSS consolidated to **one** file: `assets/styles.css`. Removed `assets/updates.css` and its HTML references.
- All content remains in page-specific JSON files, with no HTML stored in JSON.

## Test locally
From this directory run `python3 -m http.server 8080` and visit http://localhost:8080. Do not open pages with file:// because JSON and template files are loaded with fetch.

## Structure
Six root HTML shells, `templates/` for page structure, `data/` for editable text/media/links, `assets/` for CSS, JS and all original images.
