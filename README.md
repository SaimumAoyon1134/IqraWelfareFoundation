# Iqra Welfare Foundation: Website

React 19 + TypeScript + Vite + Tailwind CSS v4 · Framer Motion · GSAP · React Router · Context API.
Bilingual (English / বাংলা) via `LanguageContext`.

    npm install
    npm run dev
    npm run typecheck

## Adding translated copy
1. Add the key to `src/data/i18n/en.ts`.
2. TypeScript then forces you to add it to `bn.ts`.
3. Use `const { t } = useLanguage()` and read `t.section.key`.

For dynamic content (news, activities, members) use `Localized<T>` from `src/types`.

## Phases
1. Setup (done)  2. Design system, see /design-system (done)  3. Navbar, footer, routing, loader (done)  4. Home (done)
5. About and org body (done)  6. Activities, news, notices (done)  7. Galleries (done)  8. Donation and contact (done)
9. Services and contexts (done)  10. Animation, SEO, a11y, performance (done)

## Filling in official details
- `src/data/site.ts`: set `SITE.email`, `SITE.phone`, `SITE.address` and the `SOCIALS` URLs. Footer entries appear only when a value is set.

## Placeholder content (replace before launch)
- `src/data/mock/*`: sample campaigns, news and impact figures. Impact stays flagged `verified: false` (a notice shows) until real numbers are entered.
- Images: `src/utils/placeholder.ts` generates abstract SVGs. Put real photos in `public/images/` and point the `image` fields (and `HERO_IMAGE` in `src/data/media.ts`) at them. Prefer WebP/AVIF.
- `src/data/mock/members.ts`: organizational body (no names invented). Add `name`, `bio`, `photo`, `socials`.
- `src/data/mock/history.ts`: timeline milestones are prompts. Replace with verified history and set `year`.
- About copy (values, goals, vision) in `src/data/i18n` is draft text: review with the foundation.

## Install note
`.npmrc` sets `legacy-peer-deps=true` because `react-helmet-async@2` lists React 18 as its newest peer. It works with React 19. If a newer release declares React 19 support, remove `.npmrc`.
- `src/data/mock/activities.ts`: descriptions, objectives and "expected impact" are aims, not results. Review with the foundation.
- `src/data/mock/news.ts` and `notices.ts`: sample items. Notice attachments live in `public/documents/` (`sample-notice.pdf` is a dummy file).
- `src/data/mock/photos.ts`: generated sample photos. Swap in real images with true `width`/`height`, optional `srcSet`, and alt text in both languages. Use WebP/AVIF.
- `src/data/mock/videos.ts`: empty on purpose. Add `youtubeId` entries (the part after `v=` in a YouTube link). Embeds use youtube-nocookie.com and load only when a video is opened.

## Before launch: official details
- `src/data/donation.ts`: payment details stay hidden until `verified: true` and `details` is filled. No payment is processed or confirmed on the site.
- `src/data/site.ts`: address, phone, email, social URLs and `mapEmbedUrl` (Google Maps > Share > Embed a map).
- Contact form: with no `VITE_API_BASE_URL` it tells the visitor the message was NOT sent. Backend contract: `POST /contact` with `{name, email, phone?, subject, message}`; any 2xx counts as delivered.

## Data layer (Phase 9)
Components read data only through context hooks: `useActivities`, `useNews` (news + notices), `useGallery` (photos + videos), `useDonation` (campaigns + verified methods), `useOrganization` (members, history, impact).
Each hook loads lazily on first use, shares the result across pages, and caches it (5 min) in `src/utils/cache.ts`. Pages show skeletons while loading and an error card with Retry on failure.

With `VITE_API_BASE_URL` empty, services return the files in `src/data/mock`. Set it to use a backend. Expected endpoints (JSON `{ "data": ... }`, same shapes as `src/types/content.ts`):

| Method | Path | Returns |
|---|---|---|
| GET | /activities | Activity[] |
| GET | /news, /notices | NewsItem[], Notice[] |
| GET | /gallery/photos, /gallery/videos | GalleryPhoto[], GalleryVideo[] |
| GET | /campaigns, /donation-methods | Campaign[], DonationMethod[] (verified only) |
| GET | /members, /history, /impact | Member[], HistoryMilestone[], Impact |
| POST | /contact | 2xx when delivered |

## Launch checklist (Phase 10)
1. Create `.env.production` with `VITE_SITE_URL=https://your-real-domain` (and `VITE_API_BASE_URL` when a backend exists). `npm run build` regenerates `public/sitemap.xml` and `public/robots.txt` from it.
2. Fill the official details (`src/data/site.ts`, `src/data/donation.ts`) and replace every sample (`isSample`) item. Sample news is kept out of the sitemap and out of structured data.
3. Add a 1200x630 PNG/JPG for social sharing and pass its absolute URL as `image` to `<Seo>` on the home page.
4. `npm run build && npm run preview`, then run Lighthouse (mobile) on /, /about, /donations, /gallery. Targets: LCP < 2.5 s, CLS < 0.1, INP < 200 ms.
5. Real photos: export AVIF + WebP + a JPEG fallback at 600/1200/1800 px and use `LazyImage` `sources`/`srcSet`. Give the hero photo `priority`.
6. Deploy: `wrangler.jsonc` (single-page-app fallback) and `public/_headers` are set up for Cloudflare Workers. On other hosts, add an SPA fallback to index.html and the same cache/security headers.
7. SEO caveat: this is a client-rendered SPA. Google renders it, but other crawlers and social previews read only index.html. For the best result, add prerendering (e.g. vite-plugin-ssr / a prerender step) once content is final.
8. Remove the `/design-system` route in `src/routes/index.tsx` (it is already noindex and excluded from the sitemap).

## Accessibility notes
Skip link, one `<main>`, route announcements + focus move on navigation, labelled forms with inline errors, keyboard-operable menus/lightbox/modals with focus traps, `prefers-reduced-motion` honoured by CSS, Framer Motion (MotionConfig) and GSAP (matchMedia). Test with a screen reader (VoiceOver) in both languages before launch.


## Connecting to the backend
See [docs/BACKEND_INTEGRATION.md](docs/BACKEND_INTEGRATION.md): environment variables, which endpoint feeds which page, the donation flow, administrator sign-in (`/admin`), and Firebase setup.

## Security checks
`npm run security:scan` checks the source for the classic mistakes in a React site (see [docs/SECURITY.md](docs/SECURITY.md)). Run it, together with `npm run typecheck`, before every release. `public/_headers` holds the recommended protective headers and a report-only Content-Security-Policy.

## Deploying
See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for the website's hosting settings, and the backend project's `docs/DEPLOYMENT.md` for the whole launch.
