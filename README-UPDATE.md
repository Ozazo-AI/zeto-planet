# ZETO Planet update v08 — About page + Cloudflare deploy guide

This is a small incremental patch for the previously installed website (v07 header/footer update + v06 About content update). It **does not** include images, CSS, or the other unchanged pages.

## Files

- `templates/about.html` — removes the complete **Research Materials** section and its download cards.
- `data/about.json` — removes the now-unused Research Materials copy and download URLs, leaving page content as structured plain text.
- `DEPLOY.md` — step-by-step deployment of this static website from a public GitHub repository to Cloudflare Pages.

## Apply

Unzip at the website root, replacing `templates/about.html` and `data/about.json`, and adding `DEPLOY.md`. Do not delete the other existing website files.

Run `python3 -m http.server 8080` from the website root and check the About page and the other navigation links. Existing content-loading JavaScript continues to load `templates/about.html` and `data/about.json`; no JavaScript changes are required.
