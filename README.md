# evansmorgan.com

Personal portfolio — Morgan Evans, Staff Experience Designer at Adobe.

Built with [Astro](https://astro.build) + [Tailwind CSS 4](https://tailwindcss.com).

## Local development

```bash
npm run dev       # dev server at http://localhost:4321
npm run build     # production build → dist/
npm run preview   # preview the production build locally
```

## Portfolio prototype

Visit `/explore` for the chosen Editorial + creative layout:
an approximately 70% editorial / 30% creative blend with editorial
typography and spacing, alternating project compositions, and expressive accents.
Each project in the blend is a self-contained rounded panel: sage (`#EAF0E9`),
lavender (`#EEE7F5`), or blush (`#FAE8DF`). The background groups the illustration,
title, summary, and case-study action; spacing separates projects without relying
on thin dividers.
Each project opens a research-based case-study draft, with project scope folded
into its contribution summary rather than repeated on the project card.
The three stories cover Photoshop on the web, Quick skill guide, and Cross-app
Home. Discover Mode leads the Photoshop story with its acquisition problem,
licensed-sample learning experience, and reusable access model. The stories
emphasize Morgan's lead-designer contributions and curated outcomes;
the Home story includes AI prototyping and vibe coding for future vision states.
Product illustrations remain placeholders, not actual project screens.
This route is marked `noindex` and leaves the existing site
and its maintenance screen unchanged.

The layout is fixed on both pages, with no comparison controls or layout notes.
Legacy `direction` query parameters no longer change the design.

The work page contains the hero and selected projects.
`/explore/about` contains About Me and How I Think, How I Work, keeping the work
page focused. Both routes share navigation and the chosen design. About Me includes a short
introductory bio, a responsive portrait using the supplied headshot, and a
Beyond the Screen section based on provided personal notes. The existing
`/about` page is unchanged.
The mock About Me page links to the current résumé at
`/MorganEvans_Resume.pdf`, replaced with the provided PDF attachment.

Both mock pages use a compact global footer with the provided email, LinkedIn,
and Instagram links. The footer heading uses Futura PT; the main navigation
contains only Selected Work and About Me, with no separate contact tab or panel.

Project previews use a password pill and compact dialog before opening a case
study. Case-study content is encrypted (AES-GCM, PBKDF2-derived key) and only
decrypted in the visitor's browser after they enter the password, so the
readable copy never ships in the repo or the built site.

- Edit the plaintext in `src/data/portfolio-case-studies.json` (git-ignored, local only).
- Re-encrypt: `PORTFOLIO_PASSWORD='your-password' npm run encrypt:cases`
- Commit only `src/data/portfolio-case-studies.enc.json`.

Changing the password means re-running the command with a new value. Wrong
passwords show an inline error, and closing the dialog resets the flow.
Neither mode provides security: the case-study data is in the public client bundle.
Deploy only material cleared for public sharing, or implement real host/server
access control for pages and related files first. Hosting and real authentication
are not yet chosen.

Curated copy lives in `src/data/portfolio-case-studies.json`, with its shape
validated by `src/lib/portfolio-content.ts`. Outcomes retain their study context:
forecasts are not realized revenue, observational findings are not causal
estimates, and broader program impact is not assigned to a single feature.
Comparative metrics lead with rounded relative lift, with the underlying rates
and study limitations in supporting copy. Evidence and attribution notes remain
in the content data but are not rendered as separate case-study sections.

Case studies are structured for scanning: a facts strip (role, scope, timing,
key metric), three outcome cards, a challenge/approach/impact summary,
contribution chips, an optional numbered flow, a pull-quote insight, numbered
sections with a one-line lead and short bullets (extra context collapsed), and a
closing takeaway.

The design retains the portfolio's warm identity: `#FFFBF8` backgrounds and
`#663500` titles. The existing Adobe Fonts kit provides Ivy Mode for the wordmark
and expressive headings, and Futura PT for structured headings and navigation.
Lato is loaded from Google Fonts for body copy, with system-font fallbacks.

### Portfolio content references

Visual references: [Gloria Lo](https://www.glorialo.design/) and
[Pratibha Joshi](https://www.pratibhajoshi.com/). Use their clear whole-project
grouping and soft color fields as inspiration, not their artwork or exact layouts.

Use Product Design Portfolios' [Staff guide](https://www.productdesignportfolios.com/product-designer-levels/staff)
and [Principal guide](https://www.productdesignportfolios.com/product-designer-levels/principal)
to calibrate the stories, not as universal hiring requirements.

Staff-level stories should make product-area vision, stakeholder alignment, and
improvements to others' work visible. Principal-level stories should additionally
show cross-group opportunities, foundational decisions, and broader commercial
or organizational impact.

Each case study includes individual contribution, design decisions, selected
outcomes, reflection, and source/attribution notes. Separate measured outcomes from
projections, and distinguish influence-based leadership from people management.
About Me complements this evidence with personality; it does not replace it.

Position Morgan accurately as a current Staff designer. Demonstrate readiness
for the next level through the scope, judgment, influence, and outcomes of the
work, rather than claiming a Principal title.

## Project structure

```
src/
  components/
    PortfolioExploration.astro # shared mock portfolio shell, content, and themes
    MockProduct.astro       # fictional product illustrations for exploration
    Nav.astro               # top nav
    Footer.astro            # footer (dynamic copyright year)
  layouts/
    Layout.astro            # base shell (nav + footer)
    ProjectLayout.astro     # case study template (back button, hero, lightbox)
  pages/
    explore.astro           # focused mock portfolio work page
    explore/about.astro     # mock About Me + design approach page
    index.astro             # home — project cards
    about.astro             # about page
    manticore.astro         # collaborative photography case study
    photoshop-desktop.astro # photoshop desktop case study (password protected)
    photoshop-phone.astro   # photoshop mobile case study (password protected)
  styles/
    global.css              # design tokens + base styles

public/
  MorganEvans_Resume.pdf    # current résumé (keep filename when replacing)
  favicon.ico / favicon.svg
  img/
    manticore/              # collaborative photography images
    photoshop-desktop/      # ← add desktop project images here
    photoshop-phone/        # ← add mobile project images here
```

## Changing passwords

Protected case study passwords are set at the top of `src/pages/index.astro`:

```js
const PS_DESKTOP_PASSWORD = 'your-password';
const PS_PHONE_PASSWORD   = 'your-password';
```

Only the SHA-256 hash is embedded in the HTML — plaintext never appears in source.

## Deploying

Connect this repo to [Vercel](https://vercel.com) or [Netlify](https://netlify.com) — both detect Astro automatically with no extra config needed.
