# Kevalyn Tech — Cobalt Studio

A standalone responsive redesign for review. The supplied workspace had no application checkout, package files, backend, hosting configuration or repository instructions. This local Git project follows the fallback stack from the brief. Nothing here connects to the live contact form, sends mail, changes DNS or deploys the site.

## Run locally

Use Node 24 LTS and npm. Node 22.18 or later is needed for the shared TypeScript modules used directly by the server. From the project directory, install the locked dependencies and run the production build in local review mode.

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

The checks cover server-side validation, database writes, duplicate and conflicting retries, invalid origins, payload limits, throttling and storage errors. Browser checks cover direct loads and route changes, metadata, navigation, keyboard operation, content, 404s, service links, preselection on refresh, project filters, interactive steps, failed and successful submissions, a simulated lost response, reduced motion, and overflow at 320, 375, 768, 1024 and 1440 pixels. Automated axe scans run on representative pages in Chromium. A phone viewport is an emulation. Physical phones, Safari, Firefox, live mail delivery and a production deployment were outside this review.

## How it works

- The UI uses React, TypeScript, React Router, Vite, Tailwind CSS, Manrope, DM Sans and Lucide. Public pages are rendered to HTML at build time, then hydrated for client-side navigation. Express serves the matching HTML on refresh and sends a 404 status for unknown paths. The generated sitemap and robots file live in dist. Use the Express server for the form and status codes.
- src/catalogue.ts holds the ordered services and public business details. src/content.ts holds service copy, FAQs and the original draft guide. src/metadata.ts controls canonical URLs and search/social metadata.
- The form uses the existing POST /api/contact path with a new standalone implementation. It accepts JSON fields name, email, service (the catalogue slug), message and optional phone. It requires a UUID Idempotency-Key and an allowed Origin. Every confirmed enquiry is written to the enquiries collection. The key is its unique document ID. A repeated identical request confirms the same record. Changing the payload with the same ID returns 409. A new intentional enquiry gets a different ID.
- The API limits requests to 12 attempts per IP per 15 minutes in a single process and caps JSON at 20 KB. It exposes no public enquiry reader. It does not log enquiry contents. The database is the sole delivery location until an owner-approved workflow is configured.
- Build outputs, local data, environment files and browser captures are excluded from Git.

## Public site review

The prior homepage centred a generic headline over a dark gradient, foregrounded counters and offered two competing actions. The new version leads with the customer journey, puts the enquiry first and uses a kitchen studio example to connect the four services. Unverified figures, testimonials and client claims were omitted. The published contact form only contained name, email, phone and message. No live submission was made.

| Previous route | Review build |
| --- | --- |
| / | Home |
| /about | About |
| /services | Services overview |
| /portfolio | Our Work with service filters |
| /contact | Contact with optional service query |
| /technologies | Retired with 404, no equivalent |
| /careers | Retired with 404, no equivalent |

The individual service pages are /services/web-app-development, /services/digital-marketing, /services/ai-automation and /services/seo. The new Insights section is at /insights. No approved articles were available. The draft at /insights/google-ads-landing-page is marked noindex and excluded from the sitemap until approved. The three portfolio demonstrations are concepts, with no claimed client outcomes.

## Media sources

- The official logo is the unchanged PNG from [Kevalyn Tech](https://www.kevalyntech.com/logo.png). The website header pairs it with the company name. The phone and email in the former footer and contact page agreed. No WhatsApp number was identified.
- The continuous loop is an original Blender Cycles render, exported as two transparent WebPs. No 3D engine is required in the browser. To recreate the images, run `blender -b -t 2 -P art/sculpture.py -- 1660 56 20 -13 -10 157` with Blender 4.3, then `node art/optimize.mjs` before the next build.
- The concept layouts and interface examples are original. Local WebP photographs illustrate the [kitchen](https://images.unsplash.com/photo-1556912172-45b7abe8b7e1), [interior](https://images.unsplash.com/photo-1600210492486-724fe5c67fb0) and [coffee](https://images.unsplash.com/photo-1442512595331-e89e73853f31) under the [Unsplash License](https://unsplash.com/license). They do not depict projects delivered for clients.
- Fontsource packages provide the locally bundled Latin variable fonts. The visual reference supplied in the brief was used only as design direction.

## Before launch

1. Review the concept labels, founder and contact details, service copy and draft guide. Approve the guide and change its index settings in src/metadata.ts and scripts/prerender.mjs before including it in search. Supply authorised work and outcomes to replace concepts when available. WhatsApp remains off unless a number is confirmed.
2. Decide who will review the enquiries collection, which notifications are required and how long to keep enquiries. Review the visitor privacy notice and data-handling requirements before collecting live customer information. No email or CRM forwarding has been configured.
3. Configure a production MongoDB connection with its own database name, restricted permissions, backups and TLS. NODE_ENV=production requires both MONGODB_URI and explicit comma-separated ALLOWED_ORIGINS. See .env.example. Serve the site and API together over HTTPS. Set TRUST_PROXY_HOPS only to match a trusted forwarding proxy. Use a shared rate-limit store if scaling to multiple workers. Keep credentials on the server.
4. Test in staging with the actual proxy and a separate staging database, including email or CRM delivery if added. Check target mobile devices and browsers. Production deployment requires the owner’s approval.
