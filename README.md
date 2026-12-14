# evansmorgan.com

Personal portfolio — Morgan Evans, Staff Product Designer at Adobe.

Built with [Astro](https://astro.build) as a static site.

## Local development

```bash
npm run dev       # dev server at http://localhost:4321
npm run build     # production build → dist/
npm run preview   # preview the production build locally
```

## Portfolio

The site uses an Editorial + creative layout:
an approximately 70% editorial / 30% creative blend with editorial
typography and spacing, alternating project compositions, and expressive accents.
Each project in the blend is a self-contained rounded panel: sage (`#EAF0E9`),
lavender (`#EEE7F5`), or blush (`#FAE8DF`). The background groups the illustration,
title, summary, and case-study action; spacing separates projects without relying
on thin dividers.
Each project opens a case study, with project scope folded
into its contribution summary rather than repeated on the project card.
The three stories cover Photoshop on the web, Quick skill guide, and Cross-app
Home. Discover Mode leads the Photoshop story with its acquisition problem,
licensed-sample learning experience, and reusable access model. The stories
emphasize Morgan's lead-designer contributions and curated outcomes;
the Home story includes AI prototyping and vibe coding for future vision states.
Project card artwork is stylized illustration; actual product screens live
inside the encrypted case studies.

The work page (`/`) contains the hero and selected projects.
`/about` contains About Me and How I Think, How I Work, keeping the work
page focused. Both routes share navigation and the design. About Me includes a short
introductory bio, a responsive portrait using the supplied headshot, and a
Beyond the Screen section based on provided personal notes.
About Me links to the current résumé at `/MorganEvans_Resume.pdf`
(keep the filename when replacing it).

Old URLs (`/explore`, `/explore/about`, `/manticore`, `/photoshop-desktop`,
`/photoshop-phone`) redirect to the new pages via `redirects` in
`astro.config.mjs`. `404.astro` renders a not-found page in the same design.
Pages include a canonical URL, description, and Open Graph/Twitter tags; the
share image is `public/og-image.png`, a 1200×630 capture of the hero.

Both pages use a compact global footer with the provided email, LinkedIn,
and Instagram links. The footer heading uses Futura PT; the main navigation
contains only Selected Work and About Me, with no separate contact tab or panel.

Project previews use a password pill and compact dialog; the correct password
opens the case study as its own page (`/work/discover-mode/`,
`/work/quick-skill-guide/`, `/work/cross-app-home/`), with All work and
wrap-around Previous/Next links. Access is remembered in `sessionStorage` for the
browser tab, lapsing after two hours without a page visit; a locked case URL
shows the same dialog, and closing it returns home. Case-study content is encrypted (AES-GCM, PBKDF2-derived key) and only
decrypted in the visitor's browser after they enter the password, so the
readable copy never ships in the repo or the built site.

- Edit the plaintext in `src/data/portfolio-case-studies.json` (git-ignored, local only).
  Source screenshots live in `src/data/case-media/` (also git-ignored).
- Re-encrypt: `PORTFOLIO_PASSWORD='your-password' npm run encrypt:cases`
- Commit only `src/data/portfolio-case-studies.enc.json` and `public/case-media/*.bin`.

Changing the password means re-running the command with a new value. Wrong
passwords show an inline error, and closing the dialog resets the flow.
Passwords are case-insensitive and trimmed before key derivation.
The ciphertext is public (in the repo and on the site), so the password is the
only protection: use a long passphrase, never commit it, and share it only with
people who should see the work. Old ciphertext stays in git history, so rotating
the password protects only content encrypted after the change.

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
    PortfolioExploration.astro # site shell, pages, case-study renderer, styles
    MockProduct.astro          # stylized project card illustrations
  pages/
    index.astro                # selected work
    about.astro                # About Me + design approach
    404.astro                  # not-found page
    work/[slug].astro          # one page per case study
  data/
    projects.ts                # project cards, slugs, and order
    portfolio-case-studies.enc.json # encrypted case studies (committed)
    portfolio-case-studies.json     # plaintext source (git-ignored)
    case-media/                     # plaintext screenshots (git-ignored)
  lib/
    portfolio-content.ts       # case-study types and validation
    decrypt-case-studies.ts    # in-browser decryption
scripts/
  encrypt-case-studies.mjs     # encrypts case studies and media

public/
  MorganEvans_Resume.pdf    # current résumé (keep filename when replacing)
  og-image.png              # social share image
  case-media/               # encrypted case-study media (*.bin)
  CNAME                     # custom domain (evansmorgan.com)
  favicon.ico / apple-touch-icon.png
```

## Deploying

Pushing to `main` deploys to GitHub Pages at [evansmorgan.com](https://evansmorgan.com)
through `.github/workflows/deploy.yml` (Node 22, `npm ci`, `npm run build`).
