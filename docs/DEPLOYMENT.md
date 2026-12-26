# Deploying the website

The website is a static site: the build produces plain files, which Cloudflare Pages serves. The full launch (domain, database, API, sign-in, payments) is in the backend project's `docs/DEPLOYMENT.md`; this page covers only the website's part.

## Cloudflare Pages settings
| Setting | Value |
|---|---|
| Build command | `npm run build` |
| Output directory | `dist` |
| Production variable `NODE_VERSION` | `22` |
| `VITE_SITE_URL` | The website's address, e.g. `https://iqrawelfare.org` (used for the sitemap and search results) |
| `VITE_API_BASE_URL` | The API's address, e.g. `https://api.iqrawelfare.org`: only the address, no `/api` |
| `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID` | From Firebase > Project settings > Your apps > Web app |

Leave `VITE_ADMIN_PASSWORD_LOGIN` and `VITE_FIREBASE_AUTH_EMULATOR` unset. **Everything starting with `VITE_` is visible to every visitor's browser: never put a secret in one.** These values are built into the site, so **rebuild (Deployments > Retry) after changing any of them.**

The project already contains what the host needs: `public/_redirects` (every address opens the single-page app, so refreshing `/news/some-article` works), `public/_headers` (security headers, search-engine exclusion for the admin pages, long caching for the hashed files) and `.node-version`.

## The security policy (`public/_headers`)
It is shipped in *report-only* mode and lists the API at `https://api.example.org`.
1. Replace that address with your API's address.
2. Deploy, then use the whole site with the browser console open (every page, Bangla, the donation flow up to the payment page, the admin sign-in, a photo upload, a video upload). Any "Content Security Policy" message names something it would have blocked.
3. When there are none, rename `Content-Security-Policy-Report-Only` to `Content-Security-Policy` in the file and deploy. From then on it enforces.

## Checks before every release
`npm run typecheck && npm run security:scan && npm run build` (CI runs the same on every change).

## Rolling back
Cloudflare Pages > the project > **Deployments** > the last good deployment > **Rollback to this deployment**.
