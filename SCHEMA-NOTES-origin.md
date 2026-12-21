# Origin JSON schema notes

The primary file is `data/origin.json`:

```json
{
  "schemaVersion": "1.0",
  "page": "origin",
  "title": "The Origin · ZETO Planet",
  "sections": [],
  "references": []
}
```

Every section has:

- `order` (integer, ascending), `id` (unique UUID), `columns` (1, 2 or 3), `alignment` (`left`, `center`, `right`), `type` (`Card` or `Page`), and `category`.
- `title1` / `title2` (nullable objects with `text`, `fontSize`, `color`, `bold`, `italic`).
- `content` array of structured blocks.
- Optional `variant`, `anchor`, and `headingLevel` to retain the existing layout and deep links.

Content blocks include `paragraph` (`text` with safe `<strong>`, `<em>`, `<a>`), `heading`, `image` (`image.src`, `image.alt`, optional `image.caption`), `quote`, `list` (`ordered`, `items`), `formula`, `person` (`name`, `description`), and `link` (`href`, `text`). For a paragraph with an associated image, use the `image` object and `imagePosition: "before"` or `"after"`. Files remain linked from `assets/` and are not embedded in JSON.

References are separate objects with `id`, `number`, `bold`, `italic`, `hyperlinkText`, `hyperlink`, `citation`, and `remarks`. `citation` holds the complete bibliographic text preceding the source hyperlink; `remarks` holds any trailing text. `citation` permits bold/italic inline tags like other text blocks. No 300+ numbered content fields remain.

**Coverage:** 13 ordered sections (hero, six influences, introduction, six thinker chapters, convergence, ideological position, prosperity, conclusion); 23 references; 10 article illustration references. The original main article paragraphs, subheadings, quotations, lists and formula are retained.
