# ZETO Page JSON — section schema v1

This v23 migration affects **About only**. The other pages still use their existing data structures and `assets/content.js`.

`data/about.json` has `schemaVersion`, `page`, `title`, `sections` (ordered list), and `references` (array; empty on About).

A section has:
- `order` (integer, controls display order), `id` (persistent UUID, generated once when creating a section), `columns` (1/2/3), `alignment` (`left`, `center`, `right`), `type` (`Page` or `Card`), `category` (eyebrow label), `title1` and `title2` (objects or null), and `content` (array).
- Optional `variant` (`hero`, `standard`, `quote`) controls appearance independently from `type`. This retains the existing About page layout.
- Titles use `text`, `fontSize`, `color`, `bold`, and `italic`.
- Content blocks use `type` (`paragraph`, `image`, `link`), `column` (1–3), `text`, optional `image`, `imagePosition` (`before` or `after`), and optional `href`. `text` accepts only inline `<strong>`, `<b>`, `<em>`, `<i>`, `<br>`, and safe `<a href="...">` tags, not arbitrary HTML. Markup is parsed into an allowlist; scripts/attributes are not executed.
- Image metadata: `image: {"src":"assets/example.webp","alt":"...","caption":"..."}`. Put an image in its own block (type `image`) or attach it before/after a paragraph using `imagePosition`.
- Reference entries: `{ "id":"UUID", "number":"[25.2]", "bold":true, "italic":false, "hyperlinkText":"Title", "hyperlink":"https://...", "remarks":"..." }`.

IDs must be generated once and persisted in JSON (e.g. `python3 -c 'import uuid; print(uuid.uuid4())'`). The renderer rejects duplicates. It does **not** regenerate IDs on every browser load because IDs must remain stable for editing, links, and future content workflows.

## Files

Only overwrite: `about.html`, `templates/about.html`, `data/about.json`; add `assets/section-renderer.js` and `assets/about-sections.css`. Keep your existing `assets/styles.css`, `assets/site.js`, and all images unchanged.

To preview: run `python3 -m http.server 8080` at the website root, then open `http://localhost:8080/about.html`.
