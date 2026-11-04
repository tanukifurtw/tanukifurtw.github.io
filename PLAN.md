# Tanuki Personal Website — Project Plan

**Repository:** https://github.com/tanukifurtw/tanukifurtw.github.io
**Live site (once deployed):** https://tanukifurtw.github.io/

A personal landing page for tanukifurtw: an introduction, social links and small gateways to interests and personal pages. Sake is one secondary subpage, not the homepage focus. The owner should be able to arrange content, choose appearance presets and create supported subpages through Pages CMS without code or Git commands.

## Security (2026-11-04, release 0.2.3)

The site is static: no visitor accounts, database or public forms. The remaining risks come from whoever can edit the repository or the CMS, and from unsafe content pasted into the editor by accident. A targeted code review (not a full audit) led to these measures.

**In the code:**

- **HTML sanitization.**
  - Markdown bodies (bio, sake reviews) go through `rehype-sanitize` with GitHub's safe-HTML rules. This uses Astro's remark/rehype processor (`@astrojs/markdown-remark`) because the default Sätteri processor can't run rehype plugins.
  - Front-matter rich text (section text, accordions, English bio and review) is rendered with `marked` and cleaned by `sanitize-html`. It allows ordinary formatting, links and images; only http(s), mailto and same-site addresses are kept.
  - Scripts, iframes, styles, forms, event handlers and `javascript:`/`data:` URLs are removed.
- **One link check everywhere.** `safeHref` in `src/lib/url.ts` vets every typed link: card and menu links of type "link", and social links. It allows same-site addresses (`/…`, `#…`, `?…`), http(s) and mailto, and adds https:// to a bare domain such as `example.com/shop`. Anything else, including `javascript:`, `data:` and protocol-relative `//…`, drops the item.
- **Deploy workflow.** Top-level permissions are read-only. Only the deploy job has `pages: write` and `id-token: write`. Checkout doesn't keep credentials. All actions are pinned to full commit hashes, with the version in a comment: `actions/checkout` v7.0.1, `withastro/action` v6.1.4 (which pins its own dependencies), `actions/deploy-pages` v5.0.1.

**Verified:** a build with a script tag, an `onerror` image, an `onclick` element, an iframe, `javascript:` and `data:` links in the bio and in a text section, plus `javascript:` card and social links. None of it reached the output: zero unsafe `href`/`src` values, and no script, iframe or event handler. Harmless formatting survived, a bare domain became an https link, and an image in the bio was still optimized. The `safeHref` unit cases also pass.

**For the people with access (not code):**

- Turn on two-factor authentication, preferably a passkey or security key, for every GitHub account that can edit the repository. Anyone with write access to the repo, or to it through Pages CMS, can change the live site.
- Keep the collaborator list short. Install the Pages CMS GitHub App on this repository only, not on all of the account's repositories.
- **Drafts are not private.** The repository is public, so drafts, hidden sections and anything else saved in Pages CMS can be read on GitHub. Never put private information there.
- Uploaded photos can contain location (GPS) data. Strip it before uploading if that matters; many phones have an option for this when sharing.

## Social link icons (2026-11-04)

Social links show real platform icons instead of letter badges: X, YouTube, Instagram, Twitch, Discord, Telegram and GitHub. They come from **Simple Icons** (`simple-icons` npm package, CC0) and are bundled at build time. Other websites get a globe. Nothing is fetched from the platforms, at build time or in visitors' browsers; favicon fetching was rejected for privacy and reliability.

**Supported platforms (release 0.2.2):** X, Bluesky, Threads, Facebook, Instagram, YouTube, TikTok, Twitch, Discord, Telegram, LINE, 微博 Weibo, QQ, 微信 WeChat, bilibili, 小紅書, 知乎, 豆瓣, Plurk, pixiv, Mastodon, Reddit, Pinterest, Spotify, SoundCloud, Patreon, Ko-fi, Steam, Untappd, GitHub, Email (`mailto:` links, envelope icon) and Website (globe).

- **Detection:** with Platform on "auto", the platform is recognized from the link's domain. More specific domains are checked first, so `weixin.qq.com` is WeChat rather than QQ. Mastodon has no single domain, so it is chosen by hand except for `mastodon.social`.
- **Not available:** Simple Icons doesn't include LinkedIn, Douyin or Dcard. Use the globe or a custom icon for those.
- **Colors:** brand colors, darkened where needed to reach 3:1 contrast on the white badge.

Each social link in **Profile → Social links** also has an optional **Custom icon** upload, which replaces the platform icon (for a blog, shop or any site without a preset). It's resized to a 96 px WebP. Badge colors stay darker than some official brand colors so the icons stay visible on their white tiles.

Verified locally: all seven platform icons, the globe and an uploaded custom icon, on both cards and buttons.

## Rating style (2026-11-04)

The site went live on 2026-11-04 from PR #1 (merge `e57bb85`); the deploy succeeded. Follow-up work is on branch `release/0.2.1`.

**Site settings and colors → Rating style** controls how every rating looks, on sake cards and reviews:

- **Symbol:** star, heart, circle, cup (a sake cup) or flower (a cherry blossom).
- **Color:** the theme accent, gold (`#a87a1a`, at least 3:1 against every theme background), or a custom hex color.
- **Show the number:** whether "3.5" appears next to the symbols.

**Custom symbol (release 0.2.4):** Symbol can also be `custom`, which uses an uploaded **Custom symbol** image as a stencil (CSS mask): the image's opaque areas take the rating color, and half ratings work as for the built-in symbols. Unfilled symbols show the same shape faintly (muted color at 35% opacity), because a stencil has no outline. The image is resized to a 96px WebP, keeping transparency. It must be a PNG or WebP on a transparent background; a photo or any image without transparency shows as a solid square. SVG uploads stay disabled, because an SVG opened directly can run scripts. "custom" without an uploaded image falls back to the star. Verified locally with a transparent silhouette at 3.5 in gold, and with the fallback.

Ratings stay 1 to 5 in half steps. Filled parts use the rating color; the rest of the scale is drawn as outlines in the muted text color, so it stays visible on every theme. The screen-reader label ("Rated 3.5 out of 5") is unchanged. The symbols are inline SVG drawn for this site, not a font or an icon library.

Verified locally: all five symbols at 3.5, with the accent, gold and custom colors and with the number hidden. The type check and build pass. A custom color's contrast is the owner's choice and isn't checked.

## Section styles (2026-11-04)

Every section, on the homepage and on pages, has a **Style** group in Pages CMS. Each option is a dropdown, and `auto` keeps the section's usual look, so existing content looks the same as before.

| Option | Choices | Applies to |
|---|---|---|
| Width | auto, narrow (reading width), normal (page width), wide (up to 1320 px), full (edge to edge) | All sections |
| Space above and below | small, medium (the previous spacing), large | All sections |
| Background | none, card color, accent tint, or a photo faded toward the page color so text keeps its contrast | All sections (shown as a full-width band) |
| Alignment | auto, left, center | Headings, text, social links |
| Columns on larger screens | auto, 2, 3, 4 | Cards, social link cards, galleries, sake lists. Phones keep one column (galleries can show more). |
| Image shape | auto, square, landscape (4:3), portrait (3:4), original | Cards, galleries, image and text, sake cards |

**Implementation:**

- `sectionStyle` in `content.config.ts` and the `sectionStyle` component in `.pages.yml` define the options. Select values saved as numbers or blanks are accepted.
- `SectionFrame.astro` wraps each section and applies width, spacing, background and alignment. It passes columns and image shape down as the CSS variables `--cols` and `--shape`, which the card and gallery styles read.
- Background photos are resized to a 1920 px WebP.

**Verified locally with temporary styles, since removed:** a wide accent band with 3 columns of square cards, a full-width centered text section over a photo, and a centered card-color band. Measured at 1347 px: wide content was 1268 px wide, normal 1080 px, 3 grid columns, a 1:1 image ratio and 88 px of large spacing. At 375 px, columns collapsed to one with no horizontal scroll. The type check and build pass.

Free positioning and pixel sizes remain out of scope on purpose. Every choice is a preset that works on phones.

## Two languages (2026-11-04)

The site is bilingual: **Traditional Chinese is the main language at the root, English is under `/en/`.** The design (theme, fonts, animation, page width, menu, homepage and page section order, photos) is shared; only text is translated.

| | Traditional Chinese (main) | English |
|---|---|---|
| Homepage | `/` | `/en/` |
| A page | `/about/` | `/en/about/` |
| Sake | `/sake/`, `/sake/<bottle>/` | `/en/sake/`, `/en/sake/<bottle>/` |

**How translations are stored:** every text field has an English twin in the same file, shown next to it in Pages CMS with "(English)" in its label: `heading`/`headingEn`, `title`/`titleEn`, `body`/`bodyEn`, and so on. The bio and sake reviews, whose originals are the file body, use `bioEn` and `reviewEn`. There is one file per page, entry or setting, so rearranging the homepage or changing a photo happens once.

**Behaviour:**

- A blank English field shows the Chinese original, marked `lang="zh-Hant-TW"` so screen readers and fonts treat it correctly.
- The English notice reflects how much of the text is translated (`src/lib/translation.ts`). It counts every original text field on the page that has content, and whether its English twin is filled: title, summary, section headings and text, accordion items, card wording, photo descriptions and captions, quotes, the bio and tagline (homepage), and the intro and review (sake). No twins filled: "not translated yet". Some filled: "parts of this page are shown in the original language". All filled: no notice. Names (person, site, bottle) are left out because they are often the same in both languages. Every page still exists at `/en/...`, so the switcher always has a target.
- Links typed by hand to this site (card and menu links of type "link", and links inside rich text) follow the page language: on English pages `/example/` becomes `/en/example/`. Other sites, mail links, same-page anchors, addresses already under `/en/`, and files such as `/favicon.svg` are left alone.
- The header language switcher (中文 / English) links to the same page in the other language.
- `/` is a real homepage with no redirect. Visitors aren't redirected by browser language.
- `<html lang>`, fonts and interface labels follow the address. English pages keep Traditional Chinese font fallbacks for untranslated text.
- Each page has `hreflang` alternates plus `x-default` (the Chinese version), and the sitemap pairs each address with its other-language version.
- The 404 page shows both languages, because GitHub Pages serves one 404 file for every missing address.
- Reserved page names now also include `zh-tw`, `en`, `ja` and `zh`. The CMS refuses a page title that would become one of them (a pattern on the title field, with an explanation). If one gets through anyway, for example a filename typed by hand, the page is published at `/<name>-page/` with a build warning instead of disappearing.

**Implementation:**

- The languages are configured in `astro.config.mjs` (i18n, `prefixDefaultLocale: false`) and `src/lib/i18n.ts` (`LOCALES`, `localePath`, `basePath`, `pick`).
- Each page template lives once in `src/views/` and is reused by thin route files under `src/pages/` and `src/pages/en/`.
- The old single "Site language" setting is gone; an old `language` value in `site.md` is ignored.
- Japanese interface labels remain in `i18n.ts` for a future `/ja/`, which would need a locale entry and twin fields.

**Sample content:** the placeholders are now Chinese with English twins. Six sample social links point to platform home pages (not real accounts) and are labelled as samples to replace. Remove or replace them before going live.

**Not yet verified:**

- Editing the English twin fields in the hosted Pages CMS, including how the editor shows that many paired fields.
- Whether the owner finds the Chinese text and labels natural.

## Social card templates (2026-11-04)

Implemented in the existing Social links section: buttons, cards or compact list rows, using the account links and order from Profile. Each profile link has a platform preset (auto, X, YouTube, Instagram, Twitch, Discord, Telegram, GitHub or Website), optional display name, URL and optional description. Auto recognizes the URL locally; there are no embedded feeds or third-party scripts. Existing label-and-URL entries continue to work. The homepage includes an empty-by-default card section that appears once account links are added; no example accounts are published.

The hero retains compact buttons. Home and general subpages can independently choose their Social links layout. Hosted CMS verification remains pending.

## Revised direction (2026-11-04)

This direction supersedes the sake-led defaults described in the implementation snapshot below. It is implemented on branch `release/0.2.0`, which is pushed to GitHub but not merged into `main`, so nothing is live yet (see "Milestone 0.2.0 status"). Version 0.1.0 is the first commit on that branch and also exists as the local branch `release/0.1.0`.

- **Personal homepage:** avatar/name, short introduction, social links and a compact set of interest/page cards. No featured or latest sake feed by default. Sake appears as one small card or navigation link.
- **Editable subpages:** add a general Pages collection with title, stable slug, summary, optional cover, draft status and ordered content blocks. Generate a real top-level URL for each published page, such as `/about/` or `/gallery/`. Keep `/sake/` (and `/sake/<bottle>/` reviews) as its existing specialized collection.
- **Editable navigation:** let the owner choose which published pages appear as homepage cards and reorder those cards. Page creation must not require a developer. Reserve nested page trees for later; a flat collection is sufficient initially.
- **Expandable content:** support an accordion block for short content within a page. Longer content opens a real subpage, with a visual card-to-page transition where supported. Direct links, reload, browser Back and keyboard navigation must work without relying on the animation.
- **Motion:** propose a short entrance sequence, subtle card hover/focus feedback and smooth page transitions. Provide site-wide Off / Subtle / Playful presets; default to Subtle. Honor reduced-motion preferences and keep content visible when JavaScript or transition support is absent. Avoid scroll hijacking, mandatory loading intros and autoplay sound.
- **Owner controls:** page creation, card order, section order, visibility and motion preset belong in the CMS. All of these are implemented in the CMS config; they have not yet been tried in the hosted CMS.

### Design review and proposed visual direction (2026-11-04)

Review scope: inspected the current components, styles and default content. This is a source-based design review, not a fresh rendered desktop/phone verification.

**Findings in the 0.1.0 implementation** (status after 0.2.0 in brackets):

- The site title, profile tagline, bio prompt and two homepage bottle sections still frame the whole site as a sake journal. [Fixed: personal defaults; sake is one card and menu link.]
- The centered avatar, uniform stacked sections and repeated bottle grids give the homepage a journal structure. There is no general interest-card component to introduce other parts of the owner's life. [Partly fixed: Cards section and pages added. The intro is still a full-width card above the cards rather than one combined grid.]
- The warm neutral palette and restrained accent can carry over. Changing colors alone will not establish a personal identity; the owner's actual avatar, imagery and writing matter more than placeholder assets.
- The header hard-codes Home and Sake. Its brand cannot wrap, while navigation cannot shrink; test long titles and additional links on small screens before adding pages. [Fixed: editable menu; brand and menu wrap; checked at 360 px.]
- About/text blocks have a fixed 760 px maximum instead of honoring a narrower site container. Image-and-text blocks retain two columns when no image is supplied, leaving the text in half the available desktop width. [Fixed.]
- Gallery images have empty alt text with no per-image description field. Add caption/alt controls for meaningful personal photos. [Fixed for section galleries; sake entry galleries still use generated alt text.]
- Reduced-motion CSS currently disables transitions but not keyframe animations or their pseudo-elements. Extend it when entrance and page animations are added. [Fixed: covers animations, pseudo-elements and view transitions.]

**Proposed visual direction: a small, expressive personal homepage.**

| Element | Design requirement |
|---|---|
| Identity | Lead with Tanuki's name and real avatar, a short personal introduction and labeled social links. Keep the introduction compact enough for visitors to discover the page cards without a large empty hero. |
| Composition | An orderly, varied card grid on desktop: a larger introduction card and smaller interest/page cards. Mobile uses a single column in the same reading order. Avoid masonry reordering or fixed card heights that clip longer text. |
| Sake | One modest card or navigation item opening `/sake/`. No bottle feed or sake-led branding on the default landing page. |
| Color | Retain a warm neutral default with one accent and subtle surface contrast. Existing themes remain options; the owner can choose a different mood without changing the structure. |
| Typography | Strong name/title hierarchy, readable body copy and short summaries. Check Traditional Chinese typography and wrapping with actual owner content before handoff. |
| Card content | Optional image, title, short description and clear navigation cue. Missing images use a deliberate text-only layout. Long titles wrap. Do not invent interests or social accounts as published content. |
| Expansion | Short content uses clearly labeled disclosure buttons; page cards use real links. Do not make a whole card a disclosure if it also contains competing links or buttons. |
| Subpages | Consistent title area, comfortable reading width and a clear home/back link. Keep the same visual language on the sake archive and entry pages. |
| Motion | Subtle entrance stagger and small hover/focus feedback; approximately 160–240 ms for controls and 240–350 ms for page transitions. A shared card-to-page transition is an enhancement, with ordinary navigation as fallback. No essential information depends on hover or motion. |
| Editing | Offer a few curated card/layout presets. Reordering, replacing images and adding pages must preserve spacing and typography without pixel-level editing. |

**Design acceptance checks:**

- [ ] Inspect the homepage and general subpage at 360, 768 and 1440 px, including long Chinese titles, missing images, one card and many cards.
- [x] Ensure primary touch controls have at least 44 by 44 px targets and no horizontal overflow. (Checked at 360 px.)
- [ ] Verify keyboard focus, disclosure state, browser Back and normal direct navigation.
- [ ] Verify reduced motion disables entrance and shared-element animation, including pseudo-elements; content stays visible without JavaScript.
- [ ] Check preset contrast and recheck custom colors against actual card, link and focus states.
- [ ] Confirm the owner can identify what opens a new page versus what expands inline.

### Next implementation milestone

- [x] Replace sake-led site title, description and default homepage sections with personal profile defaults.
- [x] Add the Pages collection, matching CMS fields, shared section rendering and generated routes.
- [x] Add editable page cards and navigation; omit drafts from links, routes and sitemap.
- [x] Add accessible accordion blocks and motion presets.
- [x] Implement progressive page transitions and verify direct links, Back, focus and reduced motion. (The reduced-motion device setting is covered by CSS but was not emulated in a browser.)
- [ ] Have the owner create a new interest page, add it to the homepage, reorder its blocks and publish it from a phone.

### Milestone 0.2.0 status (2026-11-04)

Committed on `release/0.2.0` and pushed to GitHub; not merged into `main`, so not deployed. `astro check` reports no errors and a production build passes on Node 24 (24.0, 24.4, 24.9 and 24.22, including a fresh clone with `npm ci`). Nothing has been tried in the hosted Pages CMS.

**Build environment note:** a reviewer saw `require is not defined` from `yaml` during content generation under Node 24. It could not be reproduced on any of the versions above. If it recurs, delete `node_modules` and `.astro`, run `npm ci` with the same Node version used to build, and record the exact Node version and command.

**What the owner can now do in Pages CMS:**

- **Pages** (`src/content/pages/<filename>.md`, published at `/<filename>/`, e.g. `/example/`, `/about/`, `/gallery/`): title, summary, cover photo, draft, and the same section blocks as the homepage. The filename is set only on creation, so renaming a page never changes its address. Names that would clash with the site's own addresses are reserved (`sake`, `index`, `404`, `pages`, `_astro`, `favicon`, `robots`): the CMS refuses such titles, and a page that still has one is published at `/<name>-page/` with a build warning (see "Two languages"). Only top-level files in `src/content/pages/` are pages, so every address is one segment.
- **Cards section** with three layouts (grid, feature with a large first card, list). Each card links to a page (picked from a list), the sake area, or any web address. Card title, summary and image fall back to the page's own. Cards for draft or deleted pages, and links without an address, are skipped.
- **Top menu** in Site settings, built from the same link types. Home always comes first; an empty menu shows only Home.
- **Accordion section**: native `<details>`/`<summary>`, keyboard operable, with 52 px rows.
- **Gallery photos** now have a description (alt text) and an optional caption.
- **Intro card hero layout**: name, tagline, bio and social links in one compact card. This is the new default.
- **Site language** (en, zh-Hant, ja): sets `lang`, font stacks (Traditional Chinese uses PingFang TC, Microsoft JhengHei or Noto Sans TC; serif and mincho load Noto Serif TC), CJK line height, and translated interface labels. Owner-written content is never translated. *Superseded by the two-language site (see "Two languages"): the language now follows the address.*
- **Animation** (off, subtle, playful; default subtle).

**Motion implementation:**

- Page transitions use native cross-document view transitions (`@view-transition`), only when Animation isn't off and the visitor hasn't asked for reduced motion. Unsupported browsers navigate normally.
- A card's image gets its shared `view-transition-name` only when that card is clicked or opened with Enter, set by a small inline script, so two cards can never share a name (for example one focused and another clicked, or the same page linked twice). Back/Forward clears it. Without JavaScript, pages cross-fade.
- Sections rise in with a short stagger. Controls take 200 ms (subtle) or 240 ms (playful); page transitions 280 or 350 ms. Content stays visible if animations never run, and nothing depends on JavaScript.
- Reduced motion or Animation off removes every transition and animation, including `::view-transition-*` pseudo-elements.

**Design review fixes:**

- The header brand and menu wrap, and the header stops being sticky below 600 px.
- All touch targets are at least 44 px.
- Narrow sections respect the narrow page width.
- Image and text without an image renders as a single text column.
- Cards without an image use a text-only style with an accent rule.
- Long titles wrap (`overflow-wrap: anywhere`).
- Placeholder social accounts were removed. The example page is labelled as an example.

**Verified locally with temporary content, since removed:**

- Draft page: no route and no sitemap entry, and skipped by both cards and the menu.
- Cards pointing to deleted pages and links without an address are skipped.
- A long Traditional Chinese title wraps at 360 px with no horizontal overflow, and no tap target is under 44 px.
- The accordion opens with Enter and keeps focus.
- Following a card by keyboard triggers a view transition with the shared image name, and Back returns home.
- With Animation off there is no view-transition rule, no entrance animation, card transitions take 0 s, and content stays at full opacity.

**Still open:**

- Owner trial in the hosted CMS, including whether the reference field stores `{path}` as expected (`resolveLink` also accepts a bare filename) and how block reordering works on a phone.
- Reduced-motion emulation in a real browser.
- Screen-reader pass.
- 768 and 1440 px review with real content.
- Confirm with the owner that the Traditional Chinese labels read naturally.

The existing status and checkmarks below describe the earlier implementation only. Completion of that work does not mean this revised milestone is complete.

## Current status (2026-11-04)

All templates, the content schema, `.pages.yml`, styles and the deployment workflow are implemented. `astro check` reports no errors, and a local production build passes. This version is committed as 0.1.0 (`9d08c02`) and is included in the pushed `release/0.2.0` branch. GitHub Pages is set to deploy from **GitHub Actions** (`build_type: workflow`, rechecked 2026-11-04).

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
| Social links | `socials` | object list: `platform` (auto, X, YouTube, Instagram, Twitch, Discord, Telegram, GitHub, Website), `label` (optional), `url`, `description` (optional) |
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
