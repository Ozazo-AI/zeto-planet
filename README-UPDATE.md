# ZETO Planet incremental update v09

Adds the supplied Yin & Yang ZETO Planet banner in two places:

- Home: directly after the Nature / Life cards in Two Guiding Dimensions.
- Solution: directly beneath “ZETO’s Two Dimensions — Defining the Purpose of Development”, before the explanation.

## Installation

Unzip into the website root, merging directories and replacing only the matching files. Keep all existing assets and other pages. This update contains **one new image asset** (the supplied banner) and only the modified templates, JSON files and stylesheet.

The root `index.html` and `solution.html` are unchanged. Their existing content loader automatically fetches `templates/index.html`, `templates/solution.html` and their JSON files. No change to the page shells is required.

After deployment, hard-refresh your browser. Test locally with `python3 -m http.server 8080`.
