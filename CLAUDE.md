# iamtrung.com — Claude instructions

## Source of truth

The `napcae/TrungOPS` repo (formerly `napcae/li` — renamed) is the **single source of truth**
for all content decisions. Never use values from the live page, `gh-pages` branch, or memory —
always fetch from `TrungOPS` first.

| What | Where in `TrungOPS` |
|------|---------------------|
| Offer name | `offers/diagnostic.md` — heading line |
| Price | `offers/diagnostic.md` — Price field |
| ICP definitions (A + B) | `strategy/icp.md` |
| Positioning / voice | `strategy/positioning.md` |
| Testimonial permission | `testimonials/wall-of-love.md` / `case-studies.md` — `Permission:` line |

## Offer name

The official offer is **"Founder Bottleneck Diagnostic"** (short) /
**"90-Minute Execution Bottleneck Diagnostic"** (full).

"The Founder Verdict" is a **testimonials section label** on the page — it is NOT the offer name.
Do not use it as a page title, metadata title, or offer name.

## Pricing

**Published, as of 2026-08-07** (`TrungOPS/decisions/offer-design/2026-08-07-flatten-diagnostic-price-live-checkout.md`,
flattens the 2026-08-06 publish decision's €500–750 range at the diagnostic rung only):

- **Diagnostic: €750 flat** (not a range), published on `/founder-diagnostic` with a live Stripe
  checkout link (`https://buy.stripe.com/4gMfZidgA6Y61rebxj38406`) next to the primary buy/book CTA.
- **€49 self-serve read** (internal codename Banana Offer) stays **off the live page for now**
  (operator call, 2026-08-07) — still canonical in `TrungOPS/offers/self-serve-assessment.md`, not
  currently rendered on `/founder-diagnostic`.
- Advisory/premium tier stays **unpublished**, value-priced, warm/referral only — the Enns lock still
  applies there.

The €299 floor and the €500–750 range are gone as public language — never use either outward-facing.
Before touching price copy, check `TrungOPS/offers/diagnostic.md` (Price section) and
`TrungOPS/context/website/landing-page.md` directly rather than trusting a cached summary — this
file has drifted stale on this exact point before.

## Git branches

- Active source: `main`
- Deployed output: `gh-pages` (auto-generated — never edit directly)
- `master` is stale and abandoned — never branch from it

All changes go on a feature branch from `main`, then PR to `main`.

## Testimonial publishing rule

Before naming anyone in a testimonial, check the `Permission:` line for that person in
`TrungOPS/testimonials/wall-of-love.md` or `testimonials/case-studies.md`.

- Permission says name cleared → safe to name (honor any caveats, e.g. "hold job-search references")
- Permission limited / anonymized → publish with role/stage only (e.g. "Founder, B2B SaaS")
- No `Permission:` line → treat as NO until confirmed

Also check the quote text itself for names or identifiable details (company name, metrics).

## Tech stack

- **Next.js 15** (static export — `output: 'export'`, output dir `./out`)
- **React 19**, TypeScript 5, Tailwind CSS 3, Radix UI
- **Package manager**: pnpm · **Node**: 18+
- Custom image loader at `/lib/image-loader.js` (required for static export)

## Commands

```
pnpm dev      # dev server → localhost:3000
pnpm build    # static export → ./out
pnpm lint
```

## Pages

| Route | File |
|-------|------|
| `/` | `app/page.tsx` |
| `/founder-diagnostic` | `app/founder-diagnostic/page.tsx` |
| `/the-innernet` | `app/the-innernet/page.tsx` |
| `/procrastination-workshop` | `app/procrastination-workshop/page.tsx` |
| `/reconnect-vietnam` | `app/reconnect-vietnam/page.tsx` |
| `/about` | `app/about/page.tsx` — entity page (Person/ProfilePage JSON-LD) |
| `/essays` + `/essays/[slug]` | `app/essays/` — indexed essays from `content/essays/*.md` |
| `/case-studies` + `/case-studies/[slug]` | `app/case-studies/` — indexed case studies from `content/case-studies/*.md` |
| `/d/[slug]` | `app/d/[slug]/page.tsx` — branded documents (see below) |

Root layout: `app/layout.tsx` — imports `<Analytics />` (Swetrix + MS Clarity).

## Essays & case studies (indexed long-form)

Unlike `/d/` documents these ARE for search and AI crawlers: indexed, in the sitemap, Article
JSON-LD, internally linked to `/founder-diagnostic` and `/about`.

- Source: `content/essays/[slug].md` and `content/case-studies/[slug].md` (frontmatter + markdown),
  rendered via `components/article-page.tsx` + `lib/articles.ts`
- Canonical copy lives in `TrungOPS/context/website/essays|case-studies/[slug].md` — edit there
  first, then mirror the body here (each file's `source:` frontmatter points back)
- Case studies are permission-gated: names/quotes only per the testimonial permission rules below
- New articles: add the markdown file, then add the URL to `public/sitemap.xml` and `public/llms.txt`

## Branded documents (handouts, one-pagers)

Forwardable documents live at stable URLs under `/d/` — unlisted (noindex, not in
nav or sitemap), forwarded person to person. Do not put them in Google Docs.

- Source: `content/documents/[slug].md` (frontmatter + markdown) → rendered at `/d/[slug]`
- Matching PDF generated during deploy → `/d/[slug].pdf` (`scripts/generate-pdfs.mjs`, local: `pnpm build && pnpm pdf`)
- Content source of truth is `TrungOPS` (see each file's `source:` frontmatter) — edit there first, then mirror the body here
- Styling: `.branded-doc` in `app/globals.css`, per `brand/guidelines.md`; testimonial attributions are italicized in the markdown and render as citations
- Updating content never changes the URL — that's the point

## 3D parallax easter egg

Hidden, off by default, site-wide (mounted in `app/layout.tsx`). Toggle: Konami code
(↑ ↑ ↓ ↓ ← → ← → B A), five quick taps on the homepage portrait (`data-p3d-trigger`), the
footer glyph (`data-p3d-toggle`, a real button), or `?3d`. Esc / "Turn off" leaves it.
Internal note (all triggers, breadcrumbs, analytics events, privacy promises):
`TrungOPS/context/website/easter-egg.md`. Keep it in step when any of these change.

- Breadcrumbs: console whisper, "Two more. / One more." while tapping the portrait, the footer
  glyph, "You found it." on a find. Swetrix `easter_egg_3d` records `via` (konami · taps ·
  footer · url); `easter_egg_3d_camera` when head tracking starts
- `SiteFooter` must render outside `<main>`: inside it, the footer picks up depth effects and
  leaks into the page's markdown sibling (fixed on `/privacy`, 2026-12-19)

- Input, best first, falling back per frame: webcam head tracking → phone tilt → mouse → idle drift
- `components/parallax-easter-egg.tsx` (toggle, inputs, chip) · `lib/parallax/head-tracker.ts`
  (camera + on-device MediaPipe face detector) · `lib/parallax/signal.mjs` (pure maths, tested)
- Depth is CSS only (`app/globals.css`, "3D parallax easter egg"): h1/h2/h3, uppercase labels,
  quote text and images get automatic depth; add `data-depth` + `style={{ "--d": n }}` for
  anything else. Keep buttons and links at depth 0. Floating text casts a shadow that stays on
  the page; framed photos get a window effect + glass glare
- The room: `lib/parallax/room.ts` mounts a true-perspective box (grid walls, targets hanging on
  strings with floor shadows) behind the page's first `main section` (or `[data-p3d-room]`),
  re-homed on client navigation. Targets are placed to stay clear of the copy at full depth;
  check desktop + phone screenshots if a hero layout changes
- MediaPipe runtime is self-hosted: `scripts/copy-mediapipe-wasm.mjs` copies it from
  `node_modules` into `public/mediapipe/wasm/` (gitignored) before `dev` and `build`. The model
  `public/mediapipe/blaze_face_short_range.tflite` is committed. Never switch to the CDN
- Camera frames never leave the device and are never drawn on the page; disclosed on `/privacy`
  ("The hidden 3D mode"). Change that section if the behaviour changes

## Analytics

Both in `components/analytics.tsx`:
- **Swetrix** — project ID `q7UGSyIUlJGO`, API `https://api.t.nettelbeckplatz.de/log`
- **MS Clarity** — project ID `x11527g676`

## Deployment

Push to `main` → GitHub Actions builds → publishes `./out` to `gh-pages`. Never edit `gh-pages` directly.
