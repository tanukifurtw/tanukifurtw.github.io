# Tanuki Personal Website — Project Plan

**Repository:** https://github.com/tanukifurtw/tanukifurtw.github.io
**Live site (once deployed):** https://tanukifurtw.github.io/

A personal landing page for tanukifurtw: an introduction, social links and small gateways to interests and personal pages. Sake is one secondary subpage, not the homepage focus. The owner should be able to arrange content, choose appearance presets and create supported subpages through Pages CMS without code or Git commands.

## Revised direction (2026-11-04)

This direction supersedes the sake-led defaults described in the implementation snapshot below. The existing implementation has not yet been changed to match it.

- **Personal homepage:** avatar/name, short introduction, social links and a compact set of interest/page cards. No featured or latest sake feed by default. Sake appears as one small card or navigation link.
- **Editable subpages:** add a general Pages collection with title, stable slug, summary, optional cover, draft status and ordered content blocks. Generate a real URL for each published page, such as `/pages/travel/`. Keep `/sake/` as its existing specialized collection.
- **Editable navigation:** let the owner choose which published pages appear as homepage cards and reorder those cards. Page creation must not require a developer. Reserve nested page trees for later; a flat collection is sufficient initially.
- **Expandable content:** support an accordion block for short content within a page. Longer content opens a real subpage, with a visual card-to-page transition where supported. Direct links, reload, browser Back and keyboard navigation must work without relying on the animation.
- **Motion:** propose a short entrance sequence, subtle card hover/focus feedback and smooth page transitions. Provide site-wide Off / Subtle / Playful presets; default to Subtle. Honor reduced-motion preferences and keep content visible when JavaScript or transition support is absent. Avoid scroll hijacking, mandatory loading intros and autoplay sound.
- **Owner controls:** page creation, card order, section order, visibility and motion preset belong in the CMS. These are proposed features, not current capabilities.

### Next implementation milestone

- [ ] Replace sake-led site title, description and default homepage sections with personal profile defaults.
- [ ] Add the Pages collection, matching CMS fields, shared section rendering and generated routes.
- [ ] Add editable page cards and navigation; omit drafts from links, routes and sitemap.
- [ ] Add accessible accordion blocks and motion presets.
- [ ] Implement progressive page transitions and verify direct links, Back, focus and reduced motion.
- [ ] Have the owner create a new interest page, add it to the homepage, reorder its blocks and publish it from a phone.

The existing status and checkmarks below describe the earlier implementation only. Completion of that work does not mean this revised milestone is complete.

## Current status (2026-11-04)

All templates, the content schema, `.pages.yml`, styles and the deployment workflow are implemented. `astro check` reports no errors, and a local production build passes. Nothing has been committed or pushed yet. GitHub Pages is set to deploy from **GitHub Actions** (`build_type: workflow`, rechecked 2026-11-04).

Verified locally with temporary test content, since removed:

- Every homepage section type renders in saved order. A hidden section is omitted.
- Draft entries and entries without a main photo are absent from the homepage, the archive, detail routes and the sitemap. An entry without a photo also logs a build warning.
- A blank date falls back to the filename date. A rating saved as the string `"4.5"` renders as 4.5 stars.
- Archive search, type filter and all three sorts work.
- The banner and split heroes work, as do the dark preset, the Mincho font, square corners and the list view.
- The detail page has no horizontal scroll at 375 px.
- Gallery links open a 1600 px WebP copy, not the original upload.

**Not yet verified:**

- Anything inside the hosted Pages CMS: forms, uploads, the image path prefix, and block reordering on desktop and phone.
- A real GitHub Actions deploy and its duration.
- Delivery of failure notifications.
- Real phone photos.

These are Phase 4 and Phase 5 work.

**Local tooling note:** Astro 7 needs Node 22.23.4 or newer (`engines` in `package.json`). On an older Node, run builds through `npx -y node@24 node_modules/astro/bin/astro.mjs build`. The deploy workflow uses Node 24.

### Owner control over layout

| Editor area (CMS label) | First-release capabilities | Content source |
|---|---|---|
| Homepage layout | Choose a centered, split, banner or minimal hero. Show or hide hero social links. Add, remove, reorder and hide sections. | `src/content/settings/home.md` |
| Homepage sections | About, Featured sake, Latest sake, Text, Image and text, Gallery, Quote, Social links and Divider. Each has **Hide this section**. Edit headings, bottle counts, text alignment, image side and divider spacing where applicable. | Ordered `sections` block list |
| Site settings and colors | Choose a color preset (washi, sakura, sumi, matcha, ai, or custom with four hex colors), a font (sans, serif, rounded, mincho), corner style (rounded, square, pill) and page width. Also set the site title and description, sake page heading and intro, and grid or list layout. | `src/content/settings/site.md` |
| Profile | Edit name, tagline, avatar, cover photo, bio and social link order. | `src/content/settings/profile.md` |
| Sake | Add, edit and delete entries. Mark an entry **Draft** or **Show on homepage**. | `src/content/sake/*.md` |

In the current implementation, the hero always stays at the top and additional routes or new section types require development. The revised milestone removes that restriction for pages made from supported blocks. The Social links section reuses the profile's links. Featured sections show entries with `featured: true`, newest first, limited to the section's count (default 3).

### Preview decision

Pages CMS has no preview, drafts or preview URLs. Save commits to `main`, and the site publishes after a successful build. Instead of a preview, the owner gets these controls:

- **Draft** on sake entries
- **Hide this section** on homepage sections
- Recovery from Git history, done by the maintainer

Revisit a branch-based preview site (for example Cloudflare Pages) only if the CMS trial shows a real need. It would add a second host and a merge step for the owner.

### Defined behavior

- **Ordering:** published entries sort by tasting date, newest first, then by entry ID. Undated entries use the date in their filename. Entries without either sort last.
- **Defaults:**
  - The hero defaults to `centered` with social links shown.
  - Featured and Latest sections show 3 entries when their count is blank.
  - The site theme defaults to `washi`, `sans`, `rounded` and `normal`.
  - The archive defaults to `grid`.
  - The banner hero without a cover photo falls back to a padded hero.
  - Blank custom colors fall back to washi.
- **Empty states:**
  - Empty Featured, Latest and Gallery sections are skipped.
  - An empty quote is skipped.
  - An empty section list leaves only the hero.
  - An empty archive shows "No sake yet".
- **Rich text:** the bio and review bodies are Markdown handled by Astro, so images inserted there are optimized. Text sections in homepage blocks are Markdown rendered with `marked`. Inline images are disabled in those blocks; use the Image and text or Gallery sections instead.
- **Images:** every template renders through Astro `<Image>`/`getImage`, producing resized WebP srcsets.
- **Contrast:** every preset passes WCAG AA (4.5:1) for body text, muted text, links and button text. For the custom preset, the CMS asks for a fairly dark accent because button text is white.
- **Failure tolerance:**
  - The schema accepts blank values (`""`/`null`) for every optional field.
  - A rating that isn't a half step is rounded rather than rejected.
  - A missing main photo hides the entry instead of failing the build, because a failed build would also block every other change the owner saves.
- **Deletion consequences (for the editing guide):**
  - Removing a Text, Image and text, or Quote section deletes that section's own text.
  - Removing About, Featured, Latest or Social links deletes nothing else; the profile and sake entries stay.
  - Hiding a section keeps its content and position.
  - Draft and hidden flags only control what appears on the website. The repository is public, so drafts can still be read on GitHub.

### Usability requirements before handoff

- Confirm the owner's preferred editor language. The current labels are English.
- Explain that Save publishes after a successful deployment, and that edits to several settings files may publish one at a time. Measure deployment time instead of promising a number. Provide a clear way to check a failed update and get help.
- Document recovery from an accidental section deletion or an unwanted theme change. Test that recovery before describing it to the owner.
- Provide screenshots of the hero layouts and themes so the owner can understand the choices.
- Run the layout-editing exercise as soon as the first CMS save deploys: add an Image and text section, move it above Featured sake, switch the theme, and check the result on a phone without help.

---

## 1. Implementation decisions

- Keep the schema (`src/content.config.ts`), the CMS fields (`.pages.yml`) and the rendering in sync.
- All public pages, listings, detail routes and the sitemap read entries through `getSake()` in `src/lib/content.ts`.
- CMS filenames are `yyyy-mm-dd-<name>.md`. The filename can only be edited when the entry is created, so the owner can give a Japanese name a romaji filename. Later name edits never change the URL. Confirm in the CMS trial that duplicate names on the same day are rejected or made unique.
- Document supported upload formats (JPEG, PNG, WebP; not HEIC) and a practical photo size. Optimizing the built site doesn't shrink the originals kept in Git history.

---

## 2. Technology stack

| Component | Technology | Responsibility |
|-----------|-----------|----------------|
| Framework | Astro 7 | Static site generation, image optimization |
| Language | TypeScript (strict) | Components, content schema |
| Styling | Plain CSS (custom properties) | Responsive layout, theme presets |
| Content editor | [Pages CMS](https://pagescms.org) (hosted app) | Content forms, ordered homepage blocks, appearance settings, image upload |
| Storage | GitHub repo | Code, content, images |
| Build and deploy | GitHub Actions (`withastro/action@v6`, `actions/deploy-pages@v5`) | Build on push, publish to Pages |
| Hosting | GitHub Pages | Public site |
| Auth | GitHub login, via the Pages CMS GitHub App | Editor access |

There is no database, API server or custom auth, and no secrets in the repo. `astro.config.mjs` sets `site: 'https://tanukifurtw.github.io'` with no `base`, and adds `@astrojs/sitemap`.

---

## 3. Architecture

Pages CMS commits the owner's saved content to `main`. GitHub Actions validates and builds the Astro site, then deploys the output to GitHub Pages if the build succeeds. A failed build leaves the previous site online. Overlapping deploys queue (`concurrency: pages`, `cancel-in-progress: false`).

---

## 4. Pages

| Route | Content | Editable via CMS |
|-------|---------|------------------|
| `/` | Selected hero and ordered homepage sections | Profile, sections, hero layout, appearance, featured entries |
| `/sake/` | Grid or list of entries, with search, type filter, and sorting by newest, highest rated or name | Entries, heading, intro, default view |
| `/sake/[slug]/` | Main photo, rating, details (brewery, type, date tasted), intro, review, gallery | Generated automatically for each published entry |
| `/404` | Not-found page | No |

Search, filtering and sorting run in the browser over data attributes on the rendered cards, with no library.

---

## 5. Content model

### Sake entry: `src/content/sake/<yyyy-mm-dd>-<name>.md`

| Field | Key | CMS type | Required | Notes |
|-------|-----|----------|----------|-------|
| Name | `name` | string | **Yes** | |
| Brewery | `brewery` | string | No | |
| Sake type | `type` | select | No | Junmai, Junmai Ginjo, Junmai Daiginjo, Honjozo, Ginjo, Daiginjo, Futsushu, Nigori, Sparkling, Koshu, Other |
| Main photo | `image` | image | For publishing | Entries without one stay hidden |
| More photos | `gallery` | image, multiple | No | |
| Rating | `rating` | select 1–5 in half steps | No | |
| Date tasted | `date` | date | No | Falls back to the filename date |
| One-line intro | `intro` | string | No | Shown on cards |
| Draft | `draft` | boolean | No | Hides the entry from the site |
| Show on homepage | `featured` | boolean | No | Used by Featured sections |
| Personal review | *(body)* | rich-text (Markdown) | No | |

**Deferred to a later version:** URL slug override, prefecture, polishing ratio, ABV, serving temperature and structured tasting notes (aroma, palate, finish). For now, tasting notes go in the review body. Each deferred field means adding it to the schema, the CMS config and the detail template together.

### Profile: `src/content/settings/profile.md`

| Field | Key | CMS type |
|-------|-----|----------|
| Display name | `name` | string (required) |
| Tagline | `tagline` | string |
| Profile photo | `avatar` | image |
| Cover photo | `cover` | image (used by the banner hero) |
| Social links | `socials` | object list: `label`, `url` |
| Bio | *(body)* | rich-text (Markdown) |

### Homepage layout: `src/content/settings/home.md`

- `hero.layout`: centered, split, banner or minimal
- `hero.showSocials`: boolean
- `sections`: a block list with `blockKey: type`. Every block has `hidden`. The block-specific fields are:

| Block | Fields |
|-------|--------|
| `about` | heading |
| `featured` | heading, limit |
| `latest` | heading, limit |
| `text` | heading, body, align (left, center) |
| `imageText` | heading, image, body, imageSide (left, right) |
| `gallery` | heading, images |
| `quote` | text, author |
| `links` | heading |
| `divider` | size (small, large) |

### Site settings and colors: `src/content/settings/site.md`

- `title` (required)
- `description`
- `sakeTitle`
- `sakeIntro`
- `sakeView`: grid or list
- `theme`:
  - `preset`: washi, sakura, sumi, matcha, ai or custom
  - `background`, `surface`, `text`, `accent`: hex colors, used with the custom preset
  - `font`: sans, serif, rounded or mincho
  - `corners`: rounded, square or pill
  - `width`: narrow, normal or wide

### Image paths

Uploads go to `src/assets/images/`. All content files are two levels below `src/`, so a single media setting covers every file:

```yaml
media:
  input: src/assets/images        # where Pages CMS saves the file
  output: ../../assets/images     # path written into the content file
```

> Confirm in the CMS trial that uploads are written with this prefix and resolve in the build.

---

## 6. Project structure

```
tanukifurtw.github.io/
├── .github/workflows/deploy.yml
├── .pages.yml                      # Pages CMS config (mirrors content.config.ts)
├── astro.config.mjs
├── package.json
├── public/
│   ├── favicon.svg
│   └── robots.txt
└── src/
    ├── assets/images/              # all CMS uploads (optimized at build)
    ├── components/
    │   ├── Header.astro
    │   ├── Footer.astro
    │   ├── Hero.astro              # four hero layouts
    │   ├── HomeSections.astro      # renders the ordered section blocks
    │   ├── SocialLinks.astro
    │   ├── SakeCard.astro          # grid and list variants
    │   └── Rating.astro
    ├── content/
    │   ├── sake/
    │   │   └── 2026-11-04-example-sake.md   # example entry, delete after handoff
    │   └── settings/
    │       ├── profile.md
    │       ├── home.md
    │       └── site.md
    ├── content.config.ts
    ├── layouts/BaseLayout.astro    # head, theme attributes, fonts, SEO/OG tags
    ├── lib/content.ts              # getSake() and the other content helpers
    ├── pages/
    │   ├── index.astro
    │   ├── 404.astro
    │   └── sake/
    │       ├── index.astro         # search, filter, sort
    │       └── [slug].astro
    └── styles/global.css           # theme presets and tokens
```

---

## 7. Roadmap

### Phase 1: Repository setup ✅
- [x] Public repo `tanukifurtw/tanukifurtw.github.io` created under the owner's account
- [x] Developer has push access
- [x] Settings → Pages → Source set to **GitHub Actions**

### Phase 2: Foundation ✅
- [x] Astro scaffold (TypeScript strict) in a local clone
- [x] `content.config.ts` and `.pages.yml` written together
- [x] Example entry, profile and settings with placeholder images
- [x] `BaseLayout`, theme tokens, header and footer
- [x] `deploy.yml` with `concurrency`
- [ ] Commit and push the first version, and confirm the first Actions deploy

### Phase 3: Design and features ✅ (local verification)
- [x] Draft and Hide this section controls, enforced on every public page, listing, route and the sitemap
- [x] All nine section types in saved order, with the chosen hero layout
- [x] Appearance controls for colors, fonts, corners and width
- [x] Defaults, empty states, missing cover photo and rich-text rendering
- [x] `/sake/` with search, type filter and sort
- [x] `/sake/[slug]/` with photo, details, review and gallery
- [x] Responsive layout, with no horizontal scroll at 375 px
- [x] Contrast passes AA on every preset
- [x] SEO: titles, descriptions, per-entry OG image, sitemap, robots.txt, 404
- [ ] Check all hero layouts and presets at 360, 768 and 1200 px after the first deploy
- [ ] Keyboard and screen-reader pass

### Phase 4: CMS integration
- [ ] Owner signs in at app.pagescms.org with GitHub and installs the Pages CMS GitHub App on this repo
- [ ] Run the early layout exercise as soon as one save deploys
- [ ] Test the full flow: create an entry with photos, edit it, delete it, edit the profile, add and remove a social link
- [ ] Switch a published entry to draft, then confirm its old URL returns 404 after the deploy
- [ ] Hide and restore a section, then confirm its content and position are kept
- [ ] Confirm the form behaves as expected for required fields, select values and blank optional values
- [ ] Confirm the upload path prefix and duplicate filenames on the same day
- [ ] Verify adding, removing and reordering sections on desktop and phone
- [ ] Save every hero and appearance preset through the CMS and inspect the result

### Phase 5: Deployment hardening and testing
- [ ] Measure the deploy time from Save to live
- [ ] Deliberately break an entry, then confirm the build fails, the old site stays up, and the failure email reaches the maintainer
- [ ] Test on a real phone with a real phone photo uploaded through the CMS
- [ ] Check page weight on `/sake/` with 20 or more entries

### Phase 6: Handoff
- [ ] Write `EDITING.md` with screenshots covering editing, layout presets, publication checks, deletion consequences and recovery. Include the measured deploy time.
- [ ] Owner adds a complete entry, edits their bio, rearranges homepage sections, changes the theme and verifies the published site without help
- [ ] Owner can follow the documented recovery steps for an accidental edit
- [ ] Delete the example entry and replace the placeholder images
- [ ] Agree on how the owner reports problems

---

## 8. Future expansion

Currently, the owner can grow the homepage with the existing section types and add sake entries. The revised milestone adds owner-created general subpages; entirely new content types and block types still need development. The deferred sake fields (§5) and a branch-based preview are the most likely next steps.

---

## 9. Acceptance checklist

- [x] Preview decision recorded: Draft and Hide controls plus recovery from Git history, with no preview site
- [x] Draft entries are absent from all generated public pages, listings and the sitemap
- [ ] A draft's old URL disappears after redeployment (confirm on the live site)
- [ ] Sections can be hidden and restored in the CMS without losing content or order
- [ ] Site works and looks right on desktop and on a real phone
- [ ] Profile, bio, avatar and social links are editable in Pages CMS
- [ ] Owner can add, remove and reorder homepage sections, and switch hero and appearance presets
- [x] All exposed settings affect the rendered site, including grid or list on the archive (verified locally)
- [ ] The owner completes the layout-editing exercise on a phone without help
- [ ] A new sake entry created in the CMS gets its own page and appears in the archive
- [ ] Photos uploaded through the CMS display correctly and are served optimized
- [x] Search, type filter and sort work
- [ ] Saving in the CMS publishes automatically within the measured deploy time
- [ ] A failed build is noticed by email and doesn't take the site down
- [ ] Owner can log in and publish without Git commands
- [x] No passwords, tokens or private keys in the repository

**Definition of done:** the homepage presents the person, with sake as a secondary link. The owner opens Pages CMS, creates a general subpage, adds its card to the homepage, rearranges sections, changes appearance and motion, and checks the published result without touching code. Sake editing remains available on its dedicated subpage. The owner knows when a save becomes public and how to recover from an unwanted change.
