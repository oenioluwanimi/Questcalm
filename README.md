# Quest Calm Therapy website

Immersive, accessible, SEO-first website for Quest Calm Therapy, a counselling and therapy practice led by Certified Professional Counselor **Mojisola Adebimpe Oladele** (Lead Counselor, ANEPCO member).

The creative concept is a journey **from overwhelm to calm**. The palette moves from night (restless) through dusk and dawn (clarity) into ivory daylight (calm). A WebGL form at the top of the home page starts restless and gradually settles as you scroll.

## Stack

| Concern | Tool |
| --- | --- |
| Framework | Astro 7 (static output, content collections, `astro:assets`) |
| Language | TypeScript (strict) |
| Interactive islands | React 19 (`client:idle` / `client:visible` / `client:load`) |
| Motion | GSAP 3 + ScrollTrigger + SplitText, Lenis smooth scroll |
| 3D | Homepage: raw WebGL raymarched SDF sculpture (no library). Breathing page: Three.js. Both lazy-loaded with adaptive quality |
| Fonts | Self-hosted Plus Jakarta Sans Variable + Newsreader Variable as a minor accent (Fontsource) |
| SEO | `@astrojs/sitemap`, JSON-LD, generated `robots.txt` |

## Getting started

```bash
npm install
npm run dev          # http://localhost:4321
npm run build        # astro check (types) + production build → dist/
npm run build:fast   # build without type-check
npm run preview      # serve dist/
npm run shots        # Playwright screenshots (desktop/tablet/mobile) → screenshots/
```

`npm run shots` uses Microsoft Edge through `playwright-core`; it needs a running preview server. Optional arguments: `node scripts/screenshots.mjs [baseUrl] [path] [viewport]`.

`node scripts/generate-og.mjs` regenerates the social share image at `public/og/quest-calm.jpg`.

## Configuration required before launch

### 1. Environment (`.env`, see `.env.example`)

| Key | Purpose |
| --- | --- |
| `SITE_URL` | Production origin, e.g. `https://questcalm.com`. Drives canonical URLs, the sitemap, Open Graph and JSON-LD. **The placeholder `https://questcalm.example` must be replaced.** |
| `PUBLIC_FORM_ENDPOINT` | Where the enquiry form POSTs JSON. Use a form service such as Formspree or Basin, or your own endpoint. Until this is set, the form tells visitors their message has **not** been sent. |
| `PUBLIC_GSC_VERIFICATION` | Google Search Console verification token (optional). |
| `PUBLIC_ANALYTICS_DOMAIN` | Plausible analytics domain (optional, privacy-friendly, no cookies). |

### 2. Practice details (`src/config/site.ts`)

Every detail the practice has not yet confirmed is deliberately left as `null` or empty. Nothing is invented. Each one appears on the site automatically once filled in:

- `contact.email`, `contact.phone`, `contact.whatsapp`, `contact.hours`: shown in the footer and on the contact page.
- `address`: enables `PostalAddress` in the LocalBusiness JSON-LD (local SEO).
- `areaServed`: cities or regions served (local SEO).
- `social`: profile links, also used as `sameAs` in structured data.

### 3. Content needing the practice's review

- `src/pages/privacy.astro` is a **template**. It must be reviewed against the data-protection law that applies (e.g. NDPA 2023 in Nigeria) and against the form provider you choose.
- **See [`CONTENT-REVIEW.md`](CONTENT-REVIEW.md)** for the full checklist of services, articles and claims that need the lead therapist's confirmation.
- `src/content/insights/*.md`: fourteen draft articles. Each one has `review: pending`, which shows an "Awaiting professional review" note on the article page. Once an article has been reviewed, set `review: approved`. To hold an article back, set `draft: true`.
- `src/content/services/*.md`: fifteen services in five areas of practice. Nine of them were added in the content expansion and need confirmation.

## Project structure

```
src/
  config/site.ts            Site-wide settings, nav, contact (null until confirmed), integrations
  content.config.ts         Collections: services, insights (zod schemas)
  content/services/*.md     Fifteen service pages (category, format, image in frontmatter)
  content/insights/*.md     Articles (cover, category, sources, review status)
  data/                     Therapist facts, home copy, FAQ, plus:
    photos.ts               Photo registry: licensing record, alt text, focal point, credit
    temperament.ts          Discover Yourself statements, scoring and profiles (draft until reviewed)
    serviceCategories.ts    The five areas of practice
    insightCategories.ts    Article topics
    support.ts              "What brings you here?" paths → services + an article
  layouts/BaseLayout.astro  <head>, SEO, header, footer, motion boot
  components/
    seo/Seo.astro           Title/meta/canonical/OG/Twitter + JSON-LD @graph
    layout/                 Header (adaptive theme, mobile menu), Footer, Cursor
    ui/                     Button, Logo, Sigil (generative thread marks), Portrait, Photo, InsightCard
    sections/home/          MindStage (sticky arch, sculpture, chapter rail, progress), Hero, Chapters, Intro, TherapistFeature
    sections/shared/        PageHero, ServicesIndex (areas | full), SupportFinder, PhotoBand, Approach, Expectations, MomentOfCalm, Faq, ClosingCta
    islands/                React: MindScene, BreathingSanctuary, EnquiryForm, TemperamentJourney
  lib/
    motion/                 GSAP setup, Lenis, declarative reveals, header, cursor, magnetic, accordion
    mind/sculpture.ts       Homepage sculpture: raw WebGL renderer, adaptive scale, pointer light
    mind/sculptureShader.ts Raymarched SDF shader (fluid streams, head, gyroid lattice, linked rings)
    mind/geometry.ts        Seeded geometry used by Sigil
    three/                  Organic form (breathing page), capability detection
    breath/                 Breathing patterns + opt-in tone
    utils/                  Organic shape maths, schema builders, formatting
  pages/                    Routes (home, about, therapist, services, insights, contact, breathe, privacy, photo-credits, 404, robots.txt)
  styles/                   tokens.css, base.css, utilities.css
```

## Design system

- **Tokens** live in `src/styles/tokens.css`: palette, fluid type scale, spacing, motion and z-index. Sections choose a theme with `data-theme="light|dark|night|linen|sand"`, and the header recolours itself to match.
- **Palette:** light grounds first. Porcelain `#F8F7F3` and white `#FDFCFA` for reading, mist green `#DCE8E2` / `#EBF2EE` and warm sand `#DCC9B8` / `#F1E9E0` for alternating sections, muted teal `#4E7770` (deepened to `#3D635C` for text and accents so small text keeps at least 4.5:1 on every light ground), and deep forest `#263E3B` for body text and the few dark sections (breathing, footer). Older token names remain as aliases of the new colours.
- **Type:** Plus Jakarta Sans for headlines and body, with a clear weight hierarchy (headings 560, body regular). Newsreader is kept only as an optional `.serif` accent. Emphasis in headings is shown with colour, not italics.
- **Shape:** soft radii (6, 14 and 28px), arch frames for imagery and the sculpture, hairline rules and numbered labels.
- **Signature:** the homepage sculpture (see below). Transparent stills rendered from the same shader (`src/assets/brand/mind-*.png`) appear in page heroes and the closing call to action, and act as the fallback without WebGL. `Sigil.astro` still marks individual services.

## Motion system

Reveals are declarative. Add an attribute and `src/lib/motion/reveals.ts` handles the rest:

| Attribute | Effect |
| --- | --- |
| `data-reveal="lines"` | SplitText line-by-line rise |
| `data-reveal="rise" / "fade" / "clip"` | Element reveal |
| `data-reveal-stagger` | Staggers children |
| `data-scrub-text` | Words brighten as you scroll |
| `data-parallax="0.1"` | Gentle parallax |

Safeguards:
- Initial hidden states only apply once the `js` class is present, so content stays fully readable without JavaScript.
- A fallback timeout reveals everything if the motion script never boots.
- `prefers-reduced-motion` disables smooth scrolling, parallax, scrubbing and shader motion.
- WebGL pauses when offscreen or when the tab is hidden, scales its resolution to the device, and falls back to a still image.

### The signature sculpture (homepage)

- A single porcelain form sits in a mist arch beside the hero and transforms continuously as you read four chapters: **Complexity** (beaded fluid streams circling the form), **Awareness** (the streams settle into a calm head in three-quarter view), **Understanding** (the cranium opens into a fine gyroid lattice with warm light inside, the face stays solid) and **Connection** (two linked rings). The last chapter's copy is careful not to promise an end to difficulty.
- It is a raymarched signed distance field (`src/lib/mind/sculptureShader.ts`): each state is a distance function and the shader blends them, so the morph is genuinely continuous rather than a crossfade. Shading is a pearlescent porcelain with soft translucency, ambient occlusion and a palette-limited sheen.
- `MindStage.astro` measures where each chapter sits and broadcasts progress (0 to 3) as a `qc:mind` event; the rail and the sculpture follow it. Scrolling is never hijacked.
- Signature interaction: with a mouse, the light and the head turn gently towards the pointer. Touch devices are unaffected.
- Adaptive quality: render scale starts below device pixel ratio and drops, followed by the raymarch step count, if frames are slow.
- Reduced motion: the form holds still and snaps to the nearest whole state. Without WebGL the pre-rendered still is shown. The copy never depends on either.

## Photography

- The photos are in `src/assets/photos/`. They are normalised to at most 2000px on the long side and compressed with mozjpeg. Astro serves them as responsive AVIF/WebP with explicit dimensions, so they cause no layout shift.
- `src/data/photos.ts` is the **attribution and licensing record**. Each photo has its alt text, focal point (`focus`), photographer, profile, original source URL and location. The file also holds the licence (`photoLicence`, the Pexels License) and the edits applied (`photoEdits`). `/photo-credits` is generated from it.
- **Grading.** Photos were graded from the original Pexels files with one shared, light-touch script so the set reads as one campaign: a gentle split tone towards the palette (slightly cooler shadows, warmer highlights, a softened black point), saturation and exposure evened out, and light sharpening. Faces and skin are never retouched.
- To add a photo:
  1. Download it from Pexels (or another source whose licence allows commercial use) and confirm "Free to use" on its photo page.
  2. Apply the same light grade, keep it to at most 2000px, give it a descriptive filename, and save it to `src/assets/photos/`.
  3. Import it in `photos.ts` and add an entry with its source URL and photographer.
  4. Use it with `<Photo photo="key" />`, or reference the key as `image:` (services) or `cover:` (articles).
- **Apart from Mojisola's portrait, every photo is illustrative and shows models.** They are not clients or staff, and no image shows a real session. Keep it that way. If a real photo of the practice is ever added, put it in its own clearly separate component, as the portrait is.

## Discover Yourself (temperament reflection)

- **Files:**
  - `src/pages/discover-yourself.astro` is the page;
  - `src/components/islands/TemperamentJourney.tsx` and its `.css` are the React island;
  - `src/data/temperament.ts` holds all the content (statements, scale, scoring and profiles).
- **Original content.** All content is original. The reference *OSPP Four Temperaments Test* is CC BY-NC-SA 4.0 (non-commercial), so it is only linked to, never reused.
- **Scoring.** Scoring is transparent: each answer scores 0–4, each temperament has five statements (0–20 points), and the results page shows the method.
- **Privacy.** Answers live only in component state. Nothing is stored, sent or put in the URL.
- **Draft mode.** `temperamentReview: 'pending'` shows a preview notice, adds `noindex`, and removes the page from the sitemap (see `astro.config.mjs`). Set it to `'approved'` after professional review.
- **Results chart.** The chart is a meter list: each temperament is scored on its own scale, so it isn't a part-to-whole chart. It uses one hue, with names and values printed as text.

## ANEPCO logo

- `src/assets/brand/anepco-logo.png` is the supplied logo, cropped and masked to its circle and otherwise unaltered. Replace it with an official high-resolution or SVG file when ANEPCO provides one.
- The logo appears via `therapist.membership.logo`, on the therapist page and in the home page's therapist section.

## Accessibility and ethics notes

- The native cursor is never hidden. The companion ring appears only on fine pointers.
- Audio is opt-in only, with a breathing tone in the breathing exercise that is off by default. Nothing autoplays.
- The enquiry form asks for no medical history. It caps the message length and warns visitors not to share sensitive details.
- A crisis notice ("not an emergency service") appears in the footer, on the contact page and in the breathing exercise.
- No testimonials, statistics, awards or credentials appear beyond those supplied.
- Articles are credited to the "Quest Calm editorial team". They are not attributed to, or presented as reviewed by, the lead therapist until she approves them.
- The "What brings you here?" finder is a way to explore services, not an assessment. It stores nothing and asks nothing.
- The tabs, filters and finder work fully without JavaScript: all content renders, and the controls are hidden.

## Deployment

The output is fully static (`dist/`), so it can be deployed to Netlify, Vercel, Cloudflare Pages or any static host. Set `SITE_URL` and the `PUBLIC_*` variables in the host's environment before building. After launch, submit `/sitemap-index.xml` in Google Search Console.

**Clean URLs.** Pages are built as files (`about.html`) and linked without the extension (`/about`), so the host must map one to the other:

- **Vercel:** `vercel.json` sets `cleanUrls: true`. Without it, every internal link returns 404.
- **Netlify and Cloudflare Pages:** they do this by default.
- **Other hosts:** enable their equivalent, such as "pretty URLs" or an `.html` extension fallback.
