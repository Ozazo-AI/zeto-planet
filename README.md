# ZETO Planet — Complete Website v18

This archive consolidates the complete website from v05 with all subsequent updates v06–v18, including the updated Problem references.

## Run locally

From this directory:

```sh
python3 -m http.server 8080
```

Then open http://localhost:8080/ . Do not open HTML using file:// because content is loaded from JSON.

## Deploy

Commit the contents of this directory (not its parent) to your GitHub repository used by Cloudflare Workers Static Assets. Check Cloudflare deployment settings for the configured static assets directory.

See DEPLOY.md for the earlier Cloudflare deployment instructions.
