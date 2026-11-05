// Content schema. Keep in sync with .pages.yml — every field the CMS can write must be accepted here,
// otherwise the build fails and the owner's change silently never goes live.
import { defineCollection, type ImageFunction } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { SOCIAL_PLATFORMS } from './lib/social';

// The CMS may save an emptied field as "" or null; treat both as "not set".
const blank = (v: unknown) => (v === '' || v === null ? undefined : v);
const opt = <T extends z.ZodType>(schema: T) => z.preprocess(blank, schema.optional());
const optList = <T extends z.ZodType>(schema: T) =>
  z.preprocess(
    (v) => (Array.isArray(v) ? v.filter((x) => blank(x) !== undefined) : []),
    z.array(schema),
  );
const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/);
// English twin of a text field (heading -> headingEn). Blank means "not translated": the original is shown.
const en = opt(z.string());
// Checkbox fields: unticked can be saved as false, "" or left out.
const flag = z.preprocess(blank, z.boolean().default(false));

export const SAKE_TYPES = [
  'Junmai',
  'Junmai Ginjo',
  'Junmai Daiginjo',
  'Honjozo',
  'Ginjo',
  'Daiginjo',
  'Futsushu',
  'Nigori',
  'Sparkling',
  'Koshu',
  'Namazake',
  'Other',
] as const;

const sake = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/sake' }),
  schema: ({ image }) =>
    z
      .object({
        name: z.string(),
        brewery: opt(z.string()),
        type: opt(z.enum(SAKE_TYPES)),
        image: opt(image()),
        gallery: optList(image()),
        // The CMS offers 1–5 in half steps as a select (saved as strings); anything else rounds to a half.
        rating: opt(z.coerce.number().min(1).max(5).transform((v) => Math.round(v * 2) / 2)),
        // Blank dates fall back to the filename's yyyy-mm-dd prefix (see lib/content.ts).
        date: opt(z.coerce.date()),
        intro: opt(z.string()),
        nameEn: en,
        introEn: en,
        // English review (Markdown). The original review is the entry body.
        reviewEn: en,
        featured: flag,
        // Drafts are kept in the CMS but left off the site.
        draft: flag,
      }),
  // Entries without a main photo are kept off the site like drafts (see lib/content.ts) rather than
  // failing the build, which would also block every other change the owner saves.
});

// Food categories: the value saved in each entry, shown as-is on Chinese pages. English pages use the names in
// FOOD_CATEGORY_EN (lib/i18n.ts). Keep in sync with the Category select in .pages.yml and with FOOD_CATEGORY_EN.
export const FOOD_CATEGORIES = ['日式', '泰式', '韓式', '中式', '西式', '小吃', '甜點', '飲品', '其他'] as const;

const food = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/food' }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      nameEn: en,
      // The shop, restaurant or stall, and where it is (country, city or neighbourhood).
      place: opt(z.string()),
      placeEn: en,
      area: opt(z.string()),
      areaEn: en,
      // Google Maps (or any map) link. Checked with safeHref when shown, so a bad address is skipped, not a build error.
      mapUrl: opt(z.string()),
      category: opt(z.enum(FOOD_CATEGORIES)),
      // Unlike sake, a main photo is optional: an entry without one is shown as a plain card.
      image: opt(image()),
      gallery: optList(image()),
      // The CMS offers 1–5 in half steps as a select (saved as strings); anything else rounds to a half.
      rating: opt(z.coerce.number().min(1).max(5).transform((v) => Math.round(v * 2) / 2)),
      // Blank dates fall back to the filename's yyyy-mm-dd prefix (see lib/content.ts).
      date: opt(z.coerce.date()),
      intro: opt(z.string()),
      introEn: en,
      // English review (Markdown). The original review is the entry body.
      reviewEn: en,
      // Drafts are kept in the CMS but left off the site.
      draft: flag,
    }),
});

const socialLink = (image: ImageFunction) =>
  z.object({
    platform: z.preprocess(blank, z.enum(SOCIAL_PLATFORMS).default('auto')),
    label: opt(z.string()),
    labelEn: en,
    url: z.string(),
    description: opt(z.string()),
    descriptionEn: en,
    // Optional uploaded icon that replaces the platform icon.
    icon: opt(image()),
  });

const profile = defineCollection({
  loader: glob({ pattern: 'profile.md', base: './src/content/settings' }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      nameEn: en,
      tagline: opt(z.string()),
      taglineEn: en,
      // English bio (Markdown). The original bio is the file body.
      bioEn: en,
      avatar: opt(image()),
      cover: opt(image()),
      socials: optList(socialLink(image)),
    }),
});

const align = opt(z.enum(['left', 'center']));

// A link to one of the owner's pages (stored by the CMS as its file path), the sake area, or any URL.
const linkKind = z.preprocess(blank, z.enum(['page', 'sake', 'food', 'link']).default('page'));

const navItem = z.object({
  kind: linkKind,
  page: opt(z.string()),
  label: opt(z.string()),
  labelEn: en,
  url: opt(z.string()),
});

/**
 * Per-section look (the "Style" group on every section in Pages CMS). "auto" keeps the section type's own default,
 * so older content and untouched sections look exactly as before. Every option is responsive: columns collapse on
 * phones and widths never exceed the screen. Keep in sync with the `sectionStyle` component in .pages.yml.
 */
const choice = <const T extends readonly [string, ...string[]]>(values: T, fallback: T[number]) =>
  // Selects can come back as numbers (2 saved unquoted) or blanks.
  z.preprocess(
    (v) => (v === undefined || v === null || v === '' ? undefined : String(v)),
    z.enum(values).default(fallback as never),
  );
const sectionStyle = (image: ImageFunction) =>
  z.preprocess(
    (v) => v ?? {},
    z.object({
      width: choice(['auto', 'narrow', 'normal', 'wide', 'full'], 'auto'),
      spacing: choice(['small', 'medium', 'large'], 'medium'),
      background: choice(['none', 'card', 'accent', 'image'], 'none'),
      backgroundImage: opt(image()),
      align: choice(['auto', 'left', 'center'], 'auto'),
      columns: choice(['auto', '2', '3', '4'], 'auto'),
      imageShape: choice(['auto', 'square', 'landscape', 'portrait', 'original'], 'auto'),
    }),
  );

/** Section blocks shared by the homepage and every page. Keep in sync with the `sections` component in .pages.yml. */
const sections = (image: ImageFunction) => {
  const style = sectionStyle(image);
  return optList(
    z.discriminatedUnion('type', [
      z.object({ type: z.literal('about'), hidden: flag, style, heading: opt(z.string()), headingEn: en }),
      z.object({
        type: z.literal('cards'),
        hidden: flag,
        style,
        heading: opt(z.string()),
        headingEn: en,
        // grid: equal cards. feature: first card large. list: compact rows.
        layout: z.preprocess(blank, z.enum(['grid', 'feature', 'list']).default('grid')),
        items: optList(
          z.object({
            kind: linkKind,
            page: opt(z.string()),
            title: opt(z.string()),
            titleEn: en,
            summary: opt(z.string()),
            summaryEn: en,
            url: opt(z.string()),
            image: opt(image()),
          }),
        ),
      }),
      z.object({
        type: z.literal('featured'),
        hidden: flag,
        style,
        heading: opt(z.string()),
        headingEn: en,
        limit: opt(z.coerce.number().int().min(1)),
      }),
      z.object({
        type: z.literal('latest'),
        hidden: flag,
        style,
        heading: opt(z.string()),
        headingEn: en,
        limit: opt(z.coerce.number().int().min(1)),
      }),
      z.object({
        type: z.literal('text'),
        hidden: flag,
        style,
        heading: opt(z.string()),
        headingEn: en,
        body: opt(z.string()),
        bodyEn: en,
        align,
      }),
      z.object({
        type: z.literal('imageText'),
        hidden: flag,
        style,
        heading: opt(z.string()),
        headingEn: en,
        image: opt(image()),
        body: opt(z.string()),
        bodyEn: en,
        imageSide: opt(z.enum(['left', 'right'])),
      }),
      z.object({
        type: z.literal('accordion'),
        hidden: flag,
        style,
        heading: opt(z.string()),
        headingEn: en,
        items: optList(z.object({ title: z.string(), titleEn: en, body: opt(z.string()), bodyEn: en })),
      }),
      z.object({
        type: z.literal('gallery'),
        hidden: flag,
        style,
        heading: opt(z.string()),
        headingEn: en,
        photos: optList(
          z.object({ image: image(), alt: opt(z.string()), altEn: en, caption: opt(z.string()), captionEn: en }),
        ),
        // Galleries saved before photos had descriptions.
        images: optList(image()),
      }),
      z.object({
        type: z.literal('quote'),
        hidden: flag,
        style,
        text: opt(z.string()),
        textEn: en,
        author: opt(z.string()),
        authorEn: en,
      }),
      z.object({
        type: z.literal('links'), hidden: flag, style, heading: opt(z.string()),
        headingEn: en,
        layout: z.preprocess(blank, z.enum(['buttons', 'cards', 'list']).default('buttons')),
      }),
      z.object({ type: z.literal('divider'), hidden: flag, style, size: opt(z.enum(['small', 'large'])) }),
    ]),
  );
};

const home = defineCollection({
  loader: glob({ pattern: 'home.md', base: './src/content/settings' }),
  schema: ({ image }) =>
    z.object({
      hero: z.preprocess(
        (v) => v ?? {},
        z.object({
          layout: z.preprocess(blank, z.enum(['centered', 'split', 'banner', 'minimal', 'card']).default('centered')),
          showSocials: z.preprocess(blank, z.boolean().default(true)),
        }),
      ),
      sections: sections(image),
    }),
});

// Owner-created pages. The filename is the URL (/<filename>/) and is only editable on creation.
// Top-level files only, so every page address is a single segment.
const pages = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/pages' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      // A page counts as translated once titleEn is filled; until then English visitors see a notice.
      titleEn: en,
      summary: opt(z.string()),
      summaryEn: en,
      cover: opt(image()),
      draft: flag,
      sections: sections(image),
    }),
});

const site = defineCollection({
  loader: glob({ pattern: 'site.md', base: './src/content/settings' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      titleEn: en,
      description: opt(z.string()),
      descriptionEn: en,
      // Site languages are fixed in src/lib/i18n.ts (Traditional Chinese at /, English at /en/).
      // Older settings files may still carry a language field; it is ignored.
      language: opt(z.string()),
      nav: optList(navItem),
      sakeTitle: opt(z.string()),
      sakeTitleEn: en,
      // Banner on the sake page; also the default image for Sake cards, so the card can morph into it.
      sakeCover: opt(image()),
      sakeIntro: opt(z.string()),
      sakeIntroEn: en,
      theme: z.preprocess(
        (v) => v ?? {},
        z.object({
          preset: z.preprocess(blank, z.enum(['sakura', 'washi', 'sumi', 'matcha', 'ai', 'custom']).default('washi')),
          background: opt(hex),
          surface: opt(hex),
          text: opt(hex),
          accent: opt(hex),
          font: z.preprocess(blank, z.enum(['sans', 'serif', 'rounded', 'mincho']).default('sans')),
          corners: z.preprocess(blank, z.enum(['rounded', 'square', 'pill']).default('rounded')),
          width: z.preprocess(blank, z.enum(['narrow', 'normal', 'wide']).default('normal')),
          // YAML 1.1 readers turn an unquoted `off` into false.
          motion: z.preprocess(
            (v) => (v === false ? 'off' : blank(v)),
            z.enum(['off', 'subtle', 'playful']).default('subtle'),
          ),
        }),
      ),
      sakeView: z.preprocess(blank, z.enum(['grid', 'list']).default('grid')),
      // The food list page (/food/), set up like the sake page above.
      foodTitle: opt(z.string()),
      foodTitleEn: en,
      foodCover: opt(image()),
      foodIntro: opt(z.string()),
      foodIntroEn: en,
      foodView: z.preprocess(blank, z.enum(['grid', 'list']).default('grid')),
      // How ratings look everywhere (cards and reviews). The scale stays 1–5 in half steps.
      rating: z.preprocess(
        (v) => v ?? {},
        z.object({
          icon: z.preprocess(blank, z.enum(['star', 'heart', 'circle', 'cup', 'flower', 'custom']).default('star')),
          // Used when icon is "custom": a silhouette whose transparent areas shape the symbol (see Rating.astro).
          customIcon: opt(image()),
          color: z.preprocess(blank, z.enum(['accent', 'gold', 'custom']).default('accent')),
          customColor: opt(hex),
          showNumber: z.preprocess(blank, z.boolean().default(true)),
        }),
      ),
    }),
});

export const collections = { sake, food, profile, home, pages, site };
