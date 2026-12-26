# Website security

`npm run security:scan` checks the source for the classic mistakes in a React site and fails on any of them: raw HTML injection (`dangerouslySetInnerHTML`, `innerHTML`), code from strings, credentials in browser storage, links that open a new tab without `rel="noopener noreferrer"`, navigation to computed addresses (open redirects), plain-`http` links, keys or secrets in source, leftover `console.log`, scripts loaded from other sites, and the Firebase code leaking out of the admin module into the public bundle. Run it before every release.

## What protects visitors
- **No raw HTML.** Every piece of text, including everything that comes from the API, is rendered through React, which escapes it. The API itself refuses HTML in stored content.
- **No credentials in the browser's storage.** The administrator's Firebase session is managed by Firebase; the site keeps nothing sensitive in `localStorage`. The language choice is the only thing stored.
- **Payments only on the provider's page.** The checkout refuses any redirect address that is not on the payment provider's own domain, and the result page believes only the server, never the address bar.
- **Admin pages** are marked "noindex", excluded in `robots.txt`, and carry no public navigation. Hiding a screen is only a convenience: the API enforces every permission.
- **The Firebase code loads only on `/admin` pages.**

## Headers (`public/_headers`)
The file sets the standard protective headers and a **report-only** Content-Security-Policy that lists exactly where the site may load things from: its own files, Cloudinary (images, video), YouTube's privacy-friendly player, Google Fonts, Firebase sign-in, and the API. Set the API address in it, use the site for a while with the browser console open, and when no reports appear, rename the header to `Content-Security-Policy` to enforce it.
Fonts come from Google Fonts. Self-hosting them removes a third party that sees each visitor's address; the CSP then needs no font entries.

## Before launch
1. `npm run security:scan && npm run typecheck && npm run build` pass.
2. `npm audit --omit=dev` is reviewed (dev tools such as Vite or ESLint do not ship to visitors).
3. `.env` holds only the public settings (API address, Firebase web-app values). Nothing secret belongs in a `VITE_*` variable: everything with that prefix is visible to every visitor.
4. HTTPS everywhere; the headers file is applied by the host; the CSP has been tested in report-only mode.
