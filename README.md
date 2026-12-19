# ZETO Planet Home Preamble — targeted hotfix v21

This patch restores the five Preamble paragraphs below the ZETO overview illustration and above Beyond GDP. It deliberately embeds the paragraph copy in `templates/index.html` as a temporary hotfix, to bypass the repeatedly failing JSON text bindings. No JSON, CSS, or site-wide renderer is changed. The existing green quotation styling remains in effect. Once content is stable, the JSON architecture can be refactored separately.

## Install

1. Extract into your existing site root, replacing `index.html` and `templates/index.html`.
2. Commit and push to GitHub; confirm a successful Cloudflare deployment.
3. Reload `https://zeto.life/` with a hard refresh.

If you still see the empty area, inspect the deployed `https://zeto.life/templates/index.html` to confirm it includes the phrase `We, the People of Planet ZETO,`. This distinguishes a deployment/cache mismatch from a renderer problem.
