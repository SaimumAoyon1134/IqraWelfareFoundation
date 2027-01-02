# Connecting the website to the backend

## Quick start
1. Start the backend (see its README) and note its address, for example `http://localhost:5000`.
2. In the frontend folder: `cp .env.example .env`, then set `VITE_API_BASE_URL=http://localhost:5000` (the origin only: the app adds `/api/v1`).
3. In the backend `.env`, set `FRONTEND_URL` to this site's address (`http://localhost:5173` in development). This controls CORS **and** where donors land after paying.
4. `npm install && npm run dev`.

With `VITE_API_BASE_URL` empty the site keeps running on its built-in sample data, as before.

## What the site reads (public, no sign-in)
| Page | Endpoint | Frontend service |
|---|---|---|
| Activities | `GET /activities` | `activityService` |
| News and Events | `GET /news` + `GET /events` (merged), `GET /notices` | `newsService` |
| Blog | `GET /blogs`, `/blogs/featured`, `/blogs/:slug`, `/blog-categories` (all with `lang`) | `blogService` |
| Photo gallery | `GET /gallery` | `galleryService` |
| Videos | `GET /videos` (YouTube or Cloudinary) | `galleryService` |
| Organization | `GET /organization-members`, `GET /history`, `GET /impact` | `organizationService` |
| Donate | `GET /donation-campaigns`, `GET /donation-methods` | `donationService` |
| Projects (no page yet) | `GET /projects` | `projectService` |
| Supporters list, totals (not shown yet) | `GET /donations/history`, `GET /donations/stats` | `donationService` |
| Contact form | `POST /contact` | `contactService` |

Lists ask for the maximum page (100 items). If a list ever grows beyond that, add paging to the page that shows it.
Records without a picture come back with `image: null`; the site then shows its neutral placeholder.
The home-page counters come from `/impact` and are computed from published records. There is no volunteer figure (the backend holds no volunteer data), so that tile is simply not shown.

## Donating
1. The visitor picks an amount and a campaign (or the general fund), enters name, email and phone, and presses **Donate securely**.
2. `POST /donations/checkout` creates a pending record. The reply holds the payment provider's page address. The site only follows it if it is on the provider's own domain.
3. The visitor pays on the provider's page.
4. The provider sends the visitor back to `/donations/result?ref=...` and separately notifies the server.
5. That page asks `GET /donations/status/:ref`, which reports what the **server** learned from the provider, and re-checks for about 30 seconds while a payment is still processing.

The browser never confirms a payment. A double click is harmless (the checkout carries an `Idempotency-Key`). The page address's own `status` value is ignored.

## Administrator sign-in (`/admin`)
The site has **one administrator**, who signs in with a **Google account** (welfarefoundationiqra@gmail.com). There is no password and no role to choose.
- Press **Continue with Google** on `/admin/login`. Firebase proves which Google account it is; the **backend** then decides: it accepts only the email listed in its `ADMIN_ALLOWED_EMAILS` setting, and only through Google (`ADMIN_GOOGLE_ONLY=true`). Any other account sees "Access denied".
- The site uses the server's answer only to decide what to show. The server enforces every permission on every request.
- Sensitive actions answer `REAUTH_REQUIRED` when the last sign-in is older than five minutes; a banner then asks the administrator to sign in again.
- **Sign out ends the administrator's sessions on all devices.**
- The email-and-password form still exists in the code but is hidden. It appears only if `VITE_ADMIN_PASSWORD_LOGIN=true`, and the backend would also have to allow it (`ADMIN_GOOGLE_ONLY=false`). Leave both off.
- The admin screens are English only and carry no public navigation. Built so far: the dashboard. The menu already lists the other sections (News, Notices, Activities, Events, Projects, Photo gallery, Videos, Team members, History, Campaigns, Donations); the unbuilt ones show "Soon" and open a short "coming next" page, so no link is dead.

## Firebase setup (once)
1. In the Firebase console create a project. Under **Authentication > Sign-in method** enable **Google** (it asks for a support email: use the foundation's) and make sure **Email/Password is disabled**.
2. Add your site's domain under **Authentication > Settings > Authorized domains**.
3. Register a **Web app** and copy its four values into the frontend `.env` (`VITE_FIREBASE_*`). They identify the project and are not secrets.
4. In the backend, create the service-account key (**Project settings > Service accounts**) and put its three values in the backend `.env`, together with `ADMIN_ALLOWED_EMAILS` and `ADMIN_GOOGLE_ONLY=true`.
5. Create the administrator once with `npm run admin:init -- --email welfarefoundationiqra@gmail.com --name "Iqra Welfare Foundation"`, then sign in at `/admin/login`.
6. Secure the Google account itself (2-Step Verification with a passkey or security key, printed backup codes, foundation-owned recovery details). It is the key to the whole site: see the backend's `docs/AUTH.md`.
7. For local development you can use the Firebase Auth emulator and set `VITE_FIREBASE_AUTH_EMULATOR=http://127.0.0.1:9099`.

## Deploying both parts
The full, ordered launch guide (domain, database, sign-in, payments, API, website, go-live, rollback) is the backend project's `docs/DEPLOYMENT.md`; running the site afterwards is its `docs/OPERATIONS.md`. This project's own part is in [DEPLOYMENT.md](DEPLOYMENT.md). The two settings that must agree: the backend's `FRONTEND_URL` is exactly the website's address, and this site's `VITE_API_BASE_URL` is the API's address (rebuild after changing it).

## Quick test checklist
- Home, Activities, News, Gallery load real data; a record with no picture shows the placeholder.
- Switch to Bangla: every new donation and result text is translated.
- Donate (sandbox): the page redirects to the provider; after paying you land on the result page; the donation shows as confirmed; the campaign total rises.
- Cancel at the provider: the result page says the payment was not completed.
- `/admin` redirects to the sign-in page when signed out; signing in with any Google account other than the administrator's shows "Access denied".

## Admin dashboard (`/admin`)
Every number and list comes from the API; nothing on this screen is sample data. Each section loads on its own, so one failing request shows a message with a retry button in that section only.

| Section | Endpoint | Who sees it |
|---|---|---|
| Statistic cards: published news, notices, activities, events, projects | `GET /dashboard/overview` (`content`) | roles that may read that content type |
| Statistic card: total donations (confirmed payments only) | `GET /dashboard/overview` (`donations`) | roles that read donations |
| Pending approvals (card and list) | `GET /dashboard/pending-approvals` | everyone; each person sees the types they may read, and "Review" only where they may publish |
| Recent administrator activity | `GET /dashboard/overview` (`recentActivity`) | super administrators (others see a note explaining why) |
| Recent news / recent notices | `GET /dashboard/recent-news`, `GET /dashboard/recent-notices` | roles that read news / notices |
| Charts: content by status, what is published | from the overview counts | roles that read any content |
| Chart: confirmed donations per day, trend, items needing attention | `GET /dashboard/donations-summary` | roles that read donations |
| Quick actions: create news, notice, activity, event | none (links) | roles that may create each type |

The charts are drawn directly as SVG and also readable as tables by screen readers; there is no chart library. The layout is a sidebar on desktop and a slide-in menu on phones and tablets.

## News and notices screens (`/admin/news`, `/admin/notices`)
Both are built from the same shared pieces (list screen, editor, bilingual fields, uploads), which the other content types will reuse.

**The list**
- Newest edits first, drafts included. Filter by status (All, Published, Drafts, Archived), by category, or search by title. The filters are kept in the address, so the back button and links from the dashboard (`?status=...`) work.
- Quick actions on each row: Publish, Unpublish, Archive, Delete, and a link to the live page for published items. Unpublish, archive and delete ask for confirmation. Published items cannot be deleted directly: unpublish or archive them first.

**The editor**
- English and Bangla for every text field, behind two tabs. Bangla is optional: the website shows English when it is empty. A check mark or "!" on each tab shows what is filled in or needs fixing.
- **News:** title, short summary, article, featured picture (JPEG, PNG or WebP up to 5 MB), category, author, tags, and a web address (set once, when the article is created, so links never break).
- **Notices:** title, details, category, deadline, "visible until" date, pin to top, PDF attachment (up to 10 MB). Dates mean the end of that day in Bangladesh time.
- **Preview** shows the article or notice in English and Bangla, exactly as the website splits paragraphs (at empty lines), without saving anything.
- **Save as draft / Save changes / Publish now / Unpublish / Archive / Delete.** Publishing straight from a draft works. If publishing fails after saving, the content stays safe as a draft and the message says so.
- Mistakes are shown next to the field. Errors the server finds are mapped back to the right field; anything that matches no field appears in a banner and is never lost.
- Leaving with unsaved changes asks first (and the browser warns on closing the tab). A picture that was uploaded but never saved is removed again when you replace or remove it; any others are removed by the backend's `npm run media:cleanup` job.

**Limits you should know about**
- Publishing is immediate. **Scheduling a notice or article for a future date is not supported** by the backend. The publication date is set when you press Publish now.
- The author can be changed but not blanked, and a web address cannot be changed after creation.
- Navigating away with the sidebar (not the Back link) does not ask about unsaved changes; closing the tab does.

## The other content screens (Phase 10.3)
Activities, events, projects, team members and history timeline use the same list screen as news and notices, and one shared editor driven by field definitions (`src/components/admin/content/resourceDefs.ts`). Photos and videos have their own add screens.

| Section | Screen | What is special |
|---|---|---|
| Activities `/admin/activities` | list, new, edit | Cover picture plus up to 12 more pictures; objectives and expected impact as one-per-line lists; "people helped" feeds the website's counter, so only enter confirmed figures; "show on the home page" |
| Events `/admin/events` | list, new, edit | Start, end and registration-closing times in Bangladesh time; the form refuses an end before the start, or registration closing after the start |
| Projects `/admin/projects` | list, new, edit | Project stage (planning, ongoing...) is separate from published/draft. The amount raised is calculated from confirmed donations and shown read-only with a progress bar: it cannot be typed |
| Team members `/admin/members` | list, new, edit | Order on the website, photo, biography, social links (https links to the right site only). Email and phone are private and never shown on the website |
| History `/admin/history` | list, new, edit | Optional year, title, text and order on the timeline |
| Photo gallery `/admin/gallery` | list, **upload**, edit | Upload up to 10 photos at once (shared title, category and optional event); publish straight away or save as drafts. Each photo's details can be edited later; the picture itself cannot be replaced (delete and upload again) |
| Videos `/admin/videos` | list, **add**, edit | Paste a YouTube link (checked instantly, with a thumbnail preview) or upload an MP4, WebM or MOV up to 200 MB. Uploads go straight to the video host, so keep the page open while it runs. The video itself cannot be replaced afterwards |

**Things the server decides, which the forms respect**
- Some optional fields can be changed but never emptied once saved (for example an event's summary, an activity's location, a biography). The form says so beside the field and refuses an empty value instead of silently ignoring it. Fields the server can clear (dates, pictures, people-helped figures, lists, email, phone) clear properly.
- The web address of activities, events and projects is chosen when the item is created and fixed afterwards.
- Every length and number limit in these forms was compared automatically with the backend's own validation files, so the form and the server agree.
- The project's "raised so far", the donation counters and the publication dates are never editable.

## Blog (`/blog`, `/admin/blogs`)
**Website.** `/blog` lists articles with a featured one on top, search in both languages, category filter, sorting and "Load more"; all of it is kept in the address. Each language version of an article has its own address (`/blog/<slug>`). Opening a link shows the version it belongs to; the language switch moves to the other version and its address. An article without a translation is shown in its own language with a short note, and gets no `hreflang`. There is no sample data: without the API the blog is empty.

**Administration.** *Blog management* in the sidebar: all blogs (counts, filters, quick actions), create new blog, categories.
- The editor has one tab per language. Each tab shows whether that version is complete; only complete versions appear on the website. Author, category and picture are shared.
- **Publishing date:** now, an earlier date, or a later one (scheduled, in Bangladesh time). The server makes a scheduled article visible at that moment.
- **Preview** shows the unsaved form with the website's own components, inside the admin screen. There is no preview address.
- Leaving through any link, or closing the tab, asks first when there are unsaved changes. The browser's Back button does not.
- Article HTML is cleaned by the server and displayed by `RichText.tsx`, which rebuilds it as React elements and never injects HTML.

The sitemap gets the articles that are published when the site is built; newer ones are added by the next build.

## Memberships
- Pages: `/membership` (form), `/membership/terms`, `/members`; admin: `/admin/memberships`, `/admin/memberships/:id`, `/admin/memberships/signatures`. Calls are in `src/services/membershipService.ts`.
- There is no sample data: without the API the directory is empty and the form says it could not reach the server.
- The fee and bKash number shown to visitors are in `src/data/membership.ts`; the server sets the real fee itself. Change both together.
- The terms and privacy text is in `src/data/membershipTerms.ts`. The foundation must approve it.
- Deploy the API (and its database indexes) before the website. Rules, email settings and PDFs: `docs/MEMBERSHIPS.md` in the backend.
