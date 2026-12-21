# Solution JSON schema — v25

`data/solution.json` contains five top-level properties: `schemaVersion`, `page`, `title`, `sections`, and `references`.

Each `sections[]` item has:
- `order` (integer), `id` (UUID), `columns` (1–3), `alignment` (`left`/`center`/`right`), `type` (`Card` or `Page`), `category`, `variant`, `title1`, `title2`, and `content` (array). `anchor` is optional.
- `title1` and `title2` each are nullable objects containing `text`, `fontSize`, `color`, `bold`, and `italic`.
- `content[]` supports `paragraph` (limited inline HTML formatting), `link`, `idea`, `image`, `quote`, `list`, and `heading`.
- An `image` content block is `{ "type": "image", "image": { "src": "assets/...", "alt": "...", "caption": "..." } }` and is inserted exactly where its block appears.
- For future composite blocks the renderer can be extended to support an `imagePosition` (`before`/`after`); today image blocks appear in array order.

`references[]` items contain `id`, `number`, `bold`, `italic`, `citation`, `hyperlinkText`, `hyperlink`, and `remarks`. `citation` can include limited inline markup with a safe source hyperlink. `hyperlinkText` and `hyperlink` additionally provide structured metadata; the renderer does not print the link twice.

The renderer sorts sections by `order` and validates UUID uniqueness and column counts before rendering. If JSON or template retrieval fails, an explicit error is shown instead of an empty content area.
