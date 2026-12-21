# ZETO Planet About — Contact Layout v38

Apply these files over the current ZETO Planet website:

- `about.html` — cache-busts About CSS to v38; other scripts untouched.
- `assets/about-sections.css` — retains prior rules and adds scoped contact overrides.
- `data/about.json` — exact latest JSON uploaded by the user, including updated Kochi description and contact information.

## Changes
- Contact welcome: responsive 18–21px, still larger than the body description.
- Contact email: responsive 18–21px, preserving emphasis with font weight.
- Desktop map: the two grid columns stretch equally; map panel and iframe fill the height of the text column, including the bottom of the email area.
- Mobile: stacked columns, map height remains 320px (280px on narrow devices) so it does not become excessively tall.

No other pages are changed. The existing `assets/section-renderer.js?v=37` must remain installed.
