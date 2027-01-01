# Kevalyn Tech — Cobalt Studio

This repository supports Cloudflare Workers with static assets and D1, as well as a standalone Express and MongoDB server. Both serve the same site and share enquiry validation. The databases are independent. Cloudflare serves the main site at www.kevalyntech.com. Account secrets and DNS records stay outside Git.

## Cloudflare deployment

1. In [Workers & Pages](https://dash.cloudflare.com/?to=/:account/workers-and-pages), choose **Create application** and import an existing Git repository as a **Worker**. Authorize GitHub access for `aagamjain22426/kevalyntech` and choose `main`.
2. Name the new Worker `kevalyntech`. If you already have a Worker with this name, choose an unused name and update `name` in wrangler.jsonc first. Use the repository root and Node 24. Set the build command to `npm run build` and the deploy command to `npx wrangler deploy`. The config designates `dist` for the static assets. The Worker can save enquiries to D1 before email is configured.
3. Review creation of the `ENQUIRIES` D1 binding. Wrangler [automatically provisions D1](https://developers.cloudflare.com/workers/wrangler/configuration/#automatic-provisioning) on the first deployment. If prompted, allow the new database. Check the binding under the deployed Worker before testing. With dashboard builds the generated database ID may only appear there.
4. **Deploy** publishes the review build at a public `workers.dev` address. Git integration can also publish later pushes to the production branch of this Worker. The existing kevalyntech Worker serves the two routes configured in wrangler.jsonc. For a separate test account, omit the routes in its local configuration. The preview includes a noindex header, which is not access control.
5. Test the supplied URL using synthetic data. Open a service, click Start a project and submit a sample enquiry. In the Cloudflare dashboard, open D1, select the database bound to `ENQUIRIES`, and inspect the `enquiries` table. The first valid submission creates the table. To confirm acceptance without displaying personal details, use `SELECT service, created_at FROM enquiries ORDER BY created_at DESC LIMIT 5;`. Use only synthetic details in the preview. Configure notifications as described below.

Cloudflare serves the pre-rendered pages and custom 404 directly. The Worker handles `POST /api/contact` on the same origin, caps JSON at 20 KB, limits submissions to approximately 10 per IP per minute per Cloudflare location and stores each unique request once. The limit is enforced by a rate limit binding. Its namespace number must be unique in the account. No IP is written to the enquiries table.

The Workers Free plan includes static asset requests and limited dynamic requests. Review [Worker limits](https://developers.cloudflare.com/workers/platform/pricing/) and [D1 limits](https://developers.cloudflare.com/d1/platform/pricing/) before launch. Free quotas apply across the account. Exceeding them can interrupt form submissions.

### Connect kevalyntech.com and www.kevalyntech.com

1. Verify that the Worker preview at `https://kevalyntech.aagamjain400.workers.dev/portfolio` shows eight web and app projects, six partner campaigns, 21 developer projects and Ask Kiva. Keep the existing D1 binding. Confirm the project is linked to `aagamjain22426/kevalyntech` on `main`.
2. Add `kevalyntech.com` to the same Cloudflare account on the Free plan. Compare the imported DNS records against the Vercel DNS zone, including subdomains, CAA, mail and verification records. Keep the existing site reachable throughout the nameserver change.
3. In Cloudflare DNS, keep the imported web records for the apex and www and enable the orange **Proxied** cloud for each. Leave mail and other services unchanged. Worker routes match requests only for proxied hosts. There is no need to create a CNAME to workers.dev.
4. In the Hostinger domain portfolio replace the Vercel nameservers with the exact pair Cloudflare assigns to this zone. Wait for Active in Cloudflare. Keep the previous Vercel deployment in place during propagation. For subsequent releases use the normal build and deploy commands above or `npm ci && npm run cf:live` from an authenticated CLI. The app and redirect routes are versioned in wrangler.jsonc and cloudflare/https.jsonc.
5. Verify TLS and the homepage, portfolio and contact pages. Check that the apex redirects to www. Check `/api/contact` with GET for a 405 method response without storing a message. The canonical URL is `https://www.kevalyntech.com`. Only the Worker preview should receive the noindex header. Confirm delivery separately using the notification setup below.

The separate `kevalyntech-https` Worker sends both HTTP hosts and public non-www HTTPS pages to `https://www.kevalyntech.com` with permanent 308 redirects. It keeps the path and query string. A more specific HTTPS route keeps apex API requests on the application Worker. The redirect Worker has no database or mail access. Deploy it with `npm run cf:https` after the app when the routes change.

### Search indexing

The production build generates `robots.txt`, `sitemap.xml` and pre-rendered HTML from the public routes. The sitemap uses the same indexability setting as the page metadata in `src/metadata.ts`. The draft, 404, form preselection and portfolio filter variants are excluded. Only canonical public URLs belong in submission requests.

- Run `npm run seo:check` after publishing a matching build. This reads the live site, validates the sitemap and IndexNow verification file and checks each canonical page without submitting URLs.
- Notify IndexNow participants of new or changed pages with `npm run indexnow -- /services/seo /services/crm`. With no paths, the command sends the entire public sitemap. The key file in `public/` is intentionally public. Keep it in sync with `scripts/search.mjs`. A successful response confirms receipt, and HTTP 202 means validation is pending.
- In a verified Google Search Console property, submit `https://www.kevalyntech.com/sitemap.xml` under Sitemaps. Check URL Inspection and the Page indexing report for Google’s actual decisions. The same sitemap can be used in Bing Webmaster Tools. An accepted notification or a successful crawl does not guarantee indexing or rankings.

### Receiving new enquiries by email

D1 stores new messages in `enquiries`. The Worker also queues each new record once in `enquiry_mail`. Records from before the update are left alone. To switch on email forwarding, add the following **runtime** settings under Workers & Pages → kevalyntech → Settings → Variables and Secrets. Never put a key in the repository, browser, build variables or a chat.

1. Create a [Resend sending key](https://resend.com/api-keys) and add it as a **Secret** named `RESEND_API_KEY`. For a test using the default sender, the Resend account email must be the recipient. It defaults to the business email in `src/catalogue.ts`. Set `ENQUIRY_TO` privately to change the inbox.
2. For production, use a [verified sending domain](https://resend.com/domains) and set `ENQUIRY_FROM` to your authorised sender address. Only do this once DNS changes are approved. The default `onboarding@resend.dev` is [for testing with your own account](https://resend.com/docs/knowledge-base/403-error-resend-dev-domain).
3. Save and deploy the updated Worker configuration. This enables delivery of **pending** messages as well as new ones. Submit one clearly marked test enquiry. Confirm the message reaches the intended inbox and that Reply selects the person who submitted the form. Check Resend's logs for bounces. Only the owner should have access to inbox and delivery records.

The Worker sends plain text to a fixed recipient with the submitter’s validated email as Reply-To. It uses the enquiry ID as the provider idempotency key. Without a key, the queue waits. With a key, new entries are dispatched after saving and a scheduled Worker checks pending entries every 15 minutes. Retries back off and stop within 23 hours of the first attempt. The API acknowledges durable storage independently of email availability. The query `SELECT status, COUNT(*) FROM enquiry_mail GROUP BY status;` checks the queue without exposing messages. Accepted means Resend accepted the request. Review failed entries in D1 and the provider before any manual resend. Check provider limits and retention before launch.

### Test Cloudflare locally

Run `npm ci` first. No Cloudflare login is required for local checks.

```sh
npm run cf:check
npm run test:cloudflare
npm run cf:dev
```

The first command builds the site and dry-runs Wrangler packaging. The second runs a temporary local Worker, tests the pre-rendered pages and checks mobile form submissions against local D1. It also tests a simulated mail outage, recovery, recipient selection and deduplication with a local D1 instance. No real email is sent. It needs Chromium as described under Verify. The last command starts an interactive local server using Wrangler's local database. Nothing is uploaded by these commands.

## Run the Express and MongoDB version locally

Use Node 24 LTS and npm. Node 22.19 or later is needed for the shared TypeScript modules used directly by the server. From the project directory, install the locked dependencies and run the production build in local review mode.

```sh
npm ci
npm run build
npm start
```

Open http://localhost:3000. Stop the server with Ctrl+C. For live editing, run `npm run dev` instead of `npm start`. Run only one local server against the review data directory at a time. Use `HOST=127.0.0.1 npm start` for a loopback-only listener.

No credentials or .env file are needed for local review. On the first run, mongodb-memory-server-core downloads MongoDB 8.0.12 to .data/bin. The local server uses a loopback-only MongoDB process, the kevalyn_review database and persistent WiredTiger files under .data/review. Use MONGOMS_SYSTEM_BINARY to select a locally installed mongod. Local review is for synthetic test data. Do not put personal information or production credentials in the review environment.

## Verify

```sh
npm run lint
npm run typecheck
npm run build
npm test
npm run test:browser
```

Tests start separate temporary MongoDB instances and ignore MONGODB_URI. The browser suite uses Chromium at CHROMIUM_PATH or /usr/bin/chromium. On systems without either, install Playwright's Chromium once with `npx playwright install chromium`. Run `node scripts/look.mjs` after a build to capture review PNGs into test-results and regenerate public/social.jpg. Rebuild if the social image changes.

The checks cover server-side validation, database writes, duplicate and conflicting retries, invalid origins, payload limits, throttling and storage errors. Browser checks cover direct loads and route changes, metadata, navigation, keyboard operation, content, 404s, service links, preselection on refresh, project filters, interactive steps, failed and successful submissions, a simulated lost response, reduced motion, and overflow at 320, 375, 768, 1024 and 1440 pixels. Automated axe scans run on representative pages in Chromium. A phone viewport is an emulation. Physical phones, Safari, Firefox, live mail delivery and Cloudflare account provisioning are outside these tests.

## How it works

- The UI uses React, TypeScript, React Router, Vite, Tailwind CSS, Manrope, DM Sans and Lucide. Public pages are rendered to HTML at build time, then hydrated for client-side navigation. Express serves the matching HTML on refresh and sends a 404 status for unknown paths. The generated sitemap and robots file live in dist. The Cloudflare configuration provides equivalent routing and form handling through Workers.
- src/catalogue.ts holds the ordered services and public business details. src/content.ts holds service copy, FAQs and the original draft guide. src/metadata.ts controls canonical URLs and search/social metadata.
- The form uses the existing POST /api/contact path with a new standalone implementation. It accepts JSON fields name, email, service (the catalogue slug), message and optional phone. It requires a UUID Idempotency-Key and an allowed Origin. Every confirmed enquiry is written to the enquiries collection. The key is its unique document ID. A repeated identical request confirms the same record. Changing the payload with the same ID returns 409. A new intentional enquiry gets a different ID.
- The Express API limits requests to 12 attempts per IP per 15 minutes in a single process and caps JSON at 20 KB. It exposes no public enquiry reader. It does not log enquiry contents. The standalone Express server uses the same optional email settings, with a single notification attempt per new record. The persistent retry queue is specific to Cloudflare.
- Build outputs, local data, environment files and browser captures are excluded from Git.

## Public site review

The prior homepage centred a generic headline over a dark gradient, foregrounded counters and offered two competing actions. The new version leads with the customer journey, puts the enquiry first and uses a kitchen studio example to connect the five services. Unverified figures, testimonials and client claims were omitted. The published contact form only contained name, email, phone and message. No live submission was made.

| Previous route | Review build |
| --- | --- |
| / | Home |
| /about | About |
| /services | Services overview |
| /portfolio | Our Work with service and product filters |
| /contact | Contact with optional service query |
| /technologies | Retired with 404, no equivalent |
| /careers | Retired with 404, no equivalent |

The individual service pages are /services/web-app-development, /services/performance-marketing, /services/ai-automation, /services/seo and /services/crm. Both Cloudflare and Express redirect /services/digital-marketing to Performance Marketing. Existing portfolio and contact links with the old service key still work. Pending email notifications recognise the old service key. The new Insights section is at /insights. No approved articles were available. The draft at /insights/google-ads-landing-page is marked noindex and excluded from the sitemap until approved. The eight web and app projects are maintained in src/projects.ts. The six marketing campaigns are in src/campaigns.ts. The homepage features both sets. The portfolio supports service and product filters, including a direct link at /portfolio?service=performance-marketing. Kiva uses local answers and service links from src/answers.ts. It keeps up to 20 exchanges in page memory and sends no chat text to a server.

## Media sources

- The [live project catalogue](https://anekantjainsagar.netlify.app/projects) lists 23 entries. The gallery excludes the personal portfolio redesign and keeps TotalTrust in the main project list, leaving 21 developer projects. The homepage and portfolio start with one project for each of the five services. Update `selection` in src/Work.tsx to change the lineup. Each project must match its service filter. Efuel India demonstrates technical SEO through its XML sitemap and structured data. The remaining projects appear only in the full portfolio and service filters. The catalogue includes prototypes and team projects. MindBridge’s source link points to Master Mind Securities. TapKaro, Trubuddies and Consciousleap could not be reached during review. Those four entries and the local RAG project use a preview link.
- `npm run build` runs `scripts/project-previews.mjs` first to create local WebP previews from the portfolio images. Run `npm run prebuild` before local development to populate the same cache. Delete a cached file under `src/generated/previews/` to refresh a changed image. Unavailable images fall back to illustrated tiles. The browser loads thumbnails from the site itself. The collection is at `/portfolio?service=developer-projects`.

- The official logo is the unchanged PNG from [Kevalyn Tech](https://www.kevalyntech.com/logo.png). The website header pairs it with the company name. The phone and email in the former footer and contact page agreed. No WhatsApp number was identified.
- The homepage and About page use a Blender Cycles model based on Kevalyn’s logo. Render from the repository root with `blender -b -P art/monogram.py -- 1440 20` and run `node art/optimize.mjs` to export both transparent WebPs. The browser uses lightweight pointer tilt and honours reduced motion.
- The team profiles and founder metadata share `founders` in src/catalogue.ts. Aagam’s portrait uses an AI-assisted square reframe of the supplied headshot. Anekant’s portrait and Akatva’s stage photograph come from their respective developer and performance marketing portfolios linked below. The three local WebPs under public/team do not depend on the portfolio hosts.
- Marketing projects use ten original screenshots from [the source portfolio](https://confident-products-033593.framer.app/performance-marketing-portfolio) under public/work/reports. Use each report’s own totals. The footwear Meta report shows 3.48× return on ad spend. Store reports include every channel and use their own date range.
- TotalTrust Solutions leads both portfolio views and appears under CRM for its client management system. DesignMate is the Flutter SaaS app for architecture firms. The interactive mockup in src/DesignMateArt.tsx recreates the lamp mark and shows Home, Team and Billing screens with sample activity. The Android and iOS filters both include it.
- Web projects use local WebP captures of the public desktop and mobile websites linked from each project. No internal tool, Android screen or private customer data is shown. Mahavira Systems uses desktop and mobile captures of https://mahavirasystems.netlify.app/ at 1440 × 900 and 390 × 844.
- The illustrative workflow uses a [kitchen photograph](https://images.unsplash.com/photo-1556912172-45b7abe8b7e1) under the [Unsplash License](https://unsplash.com/license).
- Fontsource packages provide the locally bundled Latin variable fonts. The visual reference supplied in the brief was used only as design direction.

## Before launch

1. Review the client names, founder and contact details, service copy and draft guide. Once the guide is approved, remove the draft labels and the noindex flag in src/metadata.ts, then update the draft test in tests/browser.mjs. WhatsApp remains off unless a number is confirmed.
2. Confirm the recipient, sending domain, mailbox access and retention period. Review the visitor privacy notice and data-handling requirements before collecting live customer information. Email requires the server-side configuration above.
3. For Cloudflare, check the D1 binding, account quotas, database access and backups. For the separate Express server, configure a production MongoDB connection with its own database name, restricted permissions, backups and TLS. NODE_ENV=production requires both MONGODB_URI and explicit comma-separated ALLOWED_ORIGINS. See .env.example. Serve the site and API together over HTTPS. Set TRUST_PROXY_HOPS only to match a trusted forwarding proxy. Use a shared rate-limit store if scaling to multiple workers. Keep credentials on the server.
4. Test in staging with the actual proxy and a separate staging database, including actual email delivery. Check target mobile devices and browsers. Production deployment requires the owner’s approval.
