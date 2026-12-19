# Deploy ZETO Planet to Cloudflare Pages (GitHub)

This guide is for the **static ZETO Planet website**: six HTML pages, shared CSS and JavaScript, JSON content in `data/`, templates in `templates/`, and images in `assets/`. No Node.js, build step, database, or Cloudflare Functions are required.

## 1. Confirm the repository layout

The website files should be in the **published directory**, not inside an extra nested ZIP folder:

```text
index.html
problem.html
solution.html
origin.html
blogs.html
about.html
assets/
  styles.css
  site.js
  content.js
  ...images...
data/
  index.json
  problem.json
  solution.json
  origin.json
  blogs.json
  about.json
templates/
  index.html
  problem.html
  solution.html
  origin.html
  about.html
DEPLOY.md
```

`blogs.html` builds its cards from `data/blogs.json` directly and does not require a `templates/blogs.html`.

**Important:** `data/` and `templates/` must be committed to the repository. The site loads them using browser `fetch()`. If they are missing or blocked, pages will display a content-loading error. The site uses relative paths, so deploy with `index.html` at the published root.

If the repository root is the website folder, the output directory is `.`. If the site is inside a subfolder such as `zeto-planet/`, set Cloudflare's root directory to that subfolder and keep the output directory `.` (relative to the configured root).

## 2. Test on your Mac before uploading

From the folder containing `index.html`:

```bash
python3 -m http.server 8080
```

Open <http://localhost:8080> and check all six pages. Inspect Chrome/Safari developer tools for missing assets and failed JSON/template requests. Don't use `file://` to test: local file restrictions can block `fetch()`.

## 3. Push the files to your existing public GitHub repository

Copy in the modified files from this update (see `README-UPDATE.md`) and commit them along with all existing site files and assets:

```bash
git status
git add about.html data/about.json templates/about.html DEPLOY.md
git commit -m "Remove About research downloads and add Cloudflare Pages deployment guide"
git push origin main
```

If your production branch is **not** `main`, replace it in the command and Cloudflare settings below. If the repository is not yet initialized, create it in GitHub and follow GitHub's initial push instructions. Do not commit secrets, API keys, or private files to a public repository.

## 4. Connect the public GitHub repository to Cloudflare Pages

1. Log in at <https://dash.cloudflare.com/>.
2. Open **Workers & Pages** and select **Create application** if prompted.
3. Follow the **Get started / Continue to Pages** link at the bottom and choose **Import an existing Git repository**. Cloudflare's interface may vary slightly.
4. Select **GitHub** and grant Cloudflare's Workers & Pages integration access to the intended repository if requested.
5. Select your public website repository, then **Begin setup**.
6. Use the following settings:

| Setting | Value |
|---|---|
| Project name | `zeto-planet` (or another available name) |
| Production branch | `main` (or your actual production branch) |
| Framework preset | **None** |
| Root directory | Repository root, if HTML files are there; otherwise your website subfolder |
| Build command | **Blank** (or `exit 0` if a non-empty value is required) |
| Build output directory | `.` (the directory containing `index.html`, relative to the root directory) |
| Environment variables | None needed |

7. Select **Save and Deploy**. Once deployed, Cloudflare provides a URL such as `https://zeto-planet.pages.dev` (the exact project hostname depends on name availability).
8. Open the deployment and verify `/`, `/problem.html`, `/solution.html`, `/origin.html`, `/blogs.html`, and `/about.html`.

**Note:** Cloudflare also offers Workers Static Assets for new static projects. The steps here intentionally use **Cloudflare Pages with Git integration**, which is supported for this existing website.

## 5. Automatic deployments and previews

When you push changes to the production branch, Cloudflare Pages automatically starts a deployment. Commits/branches outside the production branch can receive preview deployments, depending on your Pages Git integration configuration. You do **not** need to upload a ZIP to Cloudflare each time.

To publish a new blog, edit `data/blogs.json`, put the corresponding image under `assets/blogs/`, commit, and push. You do not need to change `blogs.html` for ordinary blog additions.

## 6. Optional custom domain

In Cloudflare dashboard: **Workers & Pages → your Pages project → Custom domains → Set up a custom domain**. Follow the on-screen domain verification and DNS steps.

- For an apex domain such as `example.com`, the domain needs to be set up as a Cloudflare zone with its nameservers configured accordingly.
- For a subdomain, follow the CNAME instructions from Cloudflare Pages; adding the custom domain through the Pages dashboard usually handles DNS when the domain is already managed in your Cloudflare account.
- Do not simply add a DNS record without first attaching the hostname in the Pages project's **Custom domains** settings.

## 7. Troubleshooting

| Symptom | Check |
|---|---|
| `404` at `/` | `index.html` is missing from the **build output directory**, or output/root directory is wrong. |
| “Content could not be loaded” | `data/*.json`, `templates/*.html`, or `assets/content.js` is missing; inspect browser Network and Console tabs. |
| Missing photograph or illustrations | Confirm correct spelling and **case** of paths such as `assets/karsh-2026.jpg`; Cloudflare paths are case-sensitive. |
| Old appearance | Confirm deployment is live, then hard-refresh the browser; check for old `?v=` CSS/JS URLs. |
| GitHub repository not listed | Verify GitHub integration permissions and that the repository is enabled for Cloudflare Workers & Pages. |
| Links work locally but not on Pages | Use paths relative to the site root, and keep `.html` filenames and referenced JSON/template files committed. |

## Official Cloudflare documentation (checked 19 December 2026)

- [Git integration / connecting GitHub](https://developers.cloudflare.com/pages/get-started/git-integration/)
- [Deploy a static HTML site with Pages](https://developers.cloudflare.com/pages/framework-guides/deploy-anything/)
- [Build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/)
- [Custom domains](https://developers.cloudflare.com/pages/configuration/custom-domains/)
- [GitHub integration](https://developers.cloudflare.com/pages/configuration/git-integration/github-integration/)
