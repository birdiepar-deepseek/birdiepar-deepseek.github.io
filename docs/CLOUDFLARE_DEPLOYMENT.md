# Cloudflare Workers Deployment Notes

**Migration date:** December 30, 2026  
**Canonical Git repo:** `/root/work/precision-analytica-site` (`git@github.com:birdiepar-deepseek/birdiepar-deepseek.github.io.git`, branch `main`)  
**Production host:** Cloudflare Workers Static Assets (`precision-analytica-site`)

---

## Why the Site Moved from GitHub Pages

On December 30, 2026, GitHub Pages (`dynamic/pages/pages-build-deployment`) stopped assigning `ubuntu-latest` hosted runners to `birdiepar-deepseek/birdiepar-deepseek.github.io` despite `$0.00` billed usage and healthy global GitHub Actions queues. Production hosting was moved to **Cloudflare Workers Static Assets** on the Free tier (`$0/mo`), removing the GitHub Actions dependency while keeping GitHub (`main`) as the canonical Git source of truth.

---

## Production Cloudflare Setup

- **Worker Name:** `precision-analytica-site` (configured in `cloudflare.config.ts`)
- **Preview URL:** `https://precision-analytica-site.panalytica.workers.dev`
- **Custom Domains:** `www.precisionanalytica.com` (canonical) and `precisionanalytica.com` (apex)
- **Apex-to-`www` Redirect:** Cloudflare zone dynamic redirect rule (`http_request_dynamic_redirect`) sends `301` from `https://precisionanalytica.com/*` to `https://www.precisionanalytica.com/*` (preserving query string).
- **Static Assets Behavior:** `htmlHandling: "auto-trailing-slash"`, `notFoundHandling: "404-page"` (serves `/404.html`).
- **Ignored Non-Public Files:** `.assetsignore` excludes `.git/`, `content/`, `docs/`, `scripts/`, `README.md`, `CNAME`, `.nojekyll`, `cloudflare.config.ts`, `package.json`, and build/dependency directories from public uploads.
- **DNS Notes:** Only the 5 old GitHub Pages records (`www` CNAME + 4 apex `A` records) were replaced by Cloudflare Workers Custom Domain records. All email (iCloud/SMTP2GO/SPF/DKIM/MX), verification TXT, `edge`, `us`, and `alerts` records remain untouched.

---

## Automatic Publishing on `git push` (Cloudflare Workers Builds)

### One-Time Dashboard Hookup
Open **https://dash.cloudflare.com/** in a normal browser (not a remote-debugging browser) and configure:
1. **Workers & Pages → `precision-analytica-site` → Settings → Build → Connect**.
2. Connect GitHub repository **`birdiepar-deepseek/birdiepar-deepseek.github.io`**.
3. Set:
   - **Production branch:** `main`
   - **Build command:** *(leave blank)*
   - **Deploy command:** `npx -y cf deploy .`
   - **Root directory:** `/` *(default)*
4. Save. (Optional: disable legacy GitHub Pages under GitHub **Settings → Pages → Branch: `None`** so pushes no longer queue unused GitHub Pages runs.)

### Everyday Publish Workflow (on `ai-debian` LXC)
Once connected, publishing is identical to before — commit and push on `ai-debian`, and Cloudflare pulls from GitHub and deploys automatically:

```bash
cd /root/work/precision-analytica-site
# Edit/add content and HTML files
python3 scripts/sync-publication-metadata.py
git diff --check
git add <changed-files>
git commit -m "Publish <title>"
git push origin main
```

---

## Manual CLI Deploy Fallback (`cf` CLI)

If you ever need to deploy directly without waiting on GitHub (from any host with Node 22.18+ and `cf` authenticated via `cf auth login --no-browser`):

```bash
DEPLOY_DIR=/tmp/precision-analytica-cf-deploy
rm -rf "$DEPLOY_DIR" && mkdir -p "$DEPLOY_DIR"
ssh ai-debian "git -C /root/work/precision-analytica-site archive HEAD" | tar -x -C "$DEPLOY_DIR"
cd "$DEPLOY_DIR"
cf deploy .
```

## Post-Deploy Verification

```bash
curl -sSI https://www.precisionanalytica.com/
curl -sSI https://www.precisionanalytica.com/essays/
curl -sSI https://www.precisionanalytica.com/<new-path>/
curl -sSI https://precisionanalytica.com/   # HTTP/2 301 -> https://www.precisionanalytica.com/
```
