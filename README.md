# Brikkhyaa Technologies — website

Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · GSAP · Motion

Each page is a single screen on desktop: header, one composed view, and a slim
bar along the bottom. Phones get a bottom tab bar and the content flows.

| Page | What it shows |
| --- | --- |
| `/` | The hero: headline, intro, actions, growth-ring illustration |
| `/services` | The tree canopy — one leaf per service; hover for details, click to open |
| `/services/[slug]` | One service: intro, outcomes, what's included, previous/next |
| `/about` | Story + photo, and the roots — the four steps of how we work |
| `/contact` | Direct contact details + the enquiry form |
| `/privacy`, `/terms` | Legal notes |

## Run it

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev                  # http://localhost:3000
npm run build && npm start   # production
```

## Editing text

All wording and company details live in [`src/content/`](src/content/):

- `site.ts` — name, address, email, **phone / WhatsApp**, hours, social links, timezone
- `home.ts`, `about.ts`, `services.ts`, `contact.ts`, `legal.ts`, `navigation.ts`

> **Phone number:** `site.ts` holds a placeholder (`+91 00000 00000`). Replace it.
> It is scrambled on the server and only decoded after a visitor clicks “Show number”.

## Contact form

- The fields change with the enquiry type (project, enterprise IT, hardware
  procurement, office & workspace, other). Fields are defined in `src/content/contact.ts`;
  the server validates against the same list.
- Enquiries are emailed through Gmail: set `GMAIL_USER` and `GMAIL_APP_PASSWORD`
  (a Google **App password**, not the account password) in `.env.local`.
- Optional copies: `CRM_WEBHOOK_URL` (+ `CRM_WEBHOOK_TOKEN`) receives JSON;
  `SLACK_WEBHOOK_URL` posts to a Slack channel.
- Spam protection: hidden honeypot field, a signed timing token (forms sent in
  under 3 s are rejected; set `FORM_SECRET`), and 5 enquiries per visitor per
  10 minutes. The limiter is in memory — swap `src/lib/rate-limit.ts` for a
  shared store (e.g. Upstash Redis) if you run many server instances.

## Brand

The mark is a lowercase **b** drawn as a tree-trunk cross-section: off-centre
growth rings, a teal core, and one V-shaped check running from the core to the
bark at 45° — parallel to the sprout-cut at the top of the stem.

- Colours: leaf green `#1C8442`, bright tree green `#2BB24C`, teal `#14B8A6`
  / `#0B7A72` (text), deep forest ink `#0B1F17`, on white.
- Files: [`public/brand/`](public/brand/) — logo, reversed logo, mark, app icon (SVG, text outlined).
- Geometry for the site, favicons and share images: `src/lib/brand.ts`.

## SEO

`metadataBase` is `https://brikkhyaa.com` (override with `NEXT_PUBLIC_SITE_URL`).
Sitemap, robots.txt, web app manifest, per-page titles/descriptions, generated
share images (`opengraph-image.tsx`), and JSON-LD for the organisation, website,
each service and breadcrumbs.

## Motion

Text reveals, magnetic buttons, cursor highlight, growing tree and rings, live
local clock. Visitors can pause all motion (bottom bar); systems that request
reduced motion get still versions automatically.

The previous static site is kept in `legacy/` for reference and can be deleted.
