# ZETO Planet – Shared MathJax Support (v33)

This is an incremental patch for the current website; extract over your existing site root.

## Files
- Six page shells (`index.html`, `problem.html`, `solution.html`, `origin.html`, `blogs.html`, `about.html`): load shared math support.
- `assets/math.js`: global formula renderer, lazy-loading MathJax 3 from jsDelivr when a formula is present; watches for dynamically injected content.
- `assets/math.css`: shared, responsive math styling.
- `assets/origin-sections.js`: renders Origin formula blocks through the shared renderer.
- `data/origin.json`: uploaded content retained, with one formula normalized to `expression` / `format` / `display`.

No images or other content files are included. The current Origin template and assets remain unchanged.

## JSON formula format (available to all page renderers)
```json
{
  "type": "formula",
  "format": "latex",
  "expression": "ZPI = ESI^{0.25} \\times HWI^{0.35} \\times NWI^{0.40}",
  "display": "block",
  "alignment": "center"
}
```

Page renderers should call `window.ZetoMath.renderFormula(block)` while building the DOM, then append the returned element. The shared `MutationObserver` typesets newly inserted formula elements automatically. Alternatively, insert `<div class="zeto-math" data-zeto-formula="...">`.

The library is **site-wide**, not Origin-specific. The Home, Problem, Solution, Origin and About content renderers have been updated to process `type: "formula"` blocks using the same global helper. Blogs loads the shared helper too; its blog-card data structure does not yet expose rich formula content blocks.

## Deployment / test
Copy patch files into repository preserving paths. Run `python3 -m http.server 8080`, then open `http://localhost:8080/origin.html` and look for the ZPI formula in **From Intellectual Ideas to Measurable Prosperity**. An Internet connection is required to download MathJax from jsDelivr. Check browser console/network for CDN errors. Commit and push to Cloudflare.
