// Content schema. Keep in sync with .pages.yml — every field the CMS can write must be accepted here,
// otherwise the build fails and the owner's change silently never goes live.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// The CMS may save an emptied field as "" or null; treat both as "not set".
const blank = (v: unknown) => (v === '' || v === null ? undefined : v);
const opt = <T extends z.ZodType>(schema: T) => z.preprocess(blank, schema.optional());
const optList = <T extends z.ZodType>(schema: T) =>
  z.preprocess(
    (v) => (Array.isArray(v) ? v.filter((x) => blank(x) !== undefined) : []),
    z.array(schema),
  );
const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/);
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
        featured: flag,
        // Drafts are kept in the CMS but left off the site.
        draft: flag,
      }),
  // Entries without a main photo are kept off the site like drafts (see lib/content.ts) rather than
  // failing the build, which would also block every other change the owner saves.
});

const socialLink = z.object({
  label: z.string(),
  url: z.string(),
});

const profile = defineCollection({
  loader: glob({ pattern: 'profile.md', base: './src/content/settings' }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      tagline: opt(z.string()),
      avatar: opt(image()),
      cover: opt(image()),
      socials: optList(socialLink),
    }),
});

const align = opt(z.enum(['left', 'center']));

const home = defineCollection({
  loader: glob({ pattern: 'home.md', base: './src/content/settings' }),
  schema: ({ image }) =>
    z.object({
      hero: z.preprocess(
        (v) => v ?? {},
        z.object({
          layout: z.preprocess(blank, z.enum(['centered', 'split', 'banner', 'minimal']).default('centered')),
          showSocials: z.preprocess(blank, z.boolean().default(true)),
        }),
      ),
      sections: optList(
        z.discriminatedUnion('type', [
          z.object({ type: z.literal('about'), hidden: flag, heading: opt(z.string()) }),
          z.object({
            type: z.literal('featured'),
            hidden: flag,
            heading: opt(z.string()),
            limit: opt(z.coerce.number().int().min(1)),
          }),
          z.object({
            type: z.literal('latest'),
            hidden: flag,
            heading: opt(z.string()),
            limit: opt(z.coerce.number().int().min(1)),
          }),
          z.object({
            type: z.literal('text'),
            hidden: flag,
            heading: opt(z.string()),
            body: opt(z.string()),
            align,
          }),
          z.object({
            type: z.literal('imageText'),
            hidden: flag,
            heading: opt(z.string()),
            image: opt(image()),
            body: opt(z.string()),
            imageSide: opt(z.enum(['left', 'right'])),
          }),
          z.object({
            type: z.literal('gallery'),
            hidden: flag,
            heading: opt(z.string()),
            images: optList(image()),
          }),
          z.object({
            type: z.literal('quote'),
            hidden: flag,
            text: opt(z.string()),
            author: opt(z.string()),
          }),
          z.object({ type: z.literal('links'), hidden: flag, heading: opt(z.string()) }),
          z.object({ type: z.literal('divider'), hidden: flag, size: opt(z.enum(['small', 'large'])) }),
        ]),
      ),
    }),
});

const site = defineCollection({
  loader: glob({ pattern: 'site.md', base: './src/content/settings' }),
  schema: z.object({
    title: z.string(),
    description: opt(z.string()),
    sakeTitle: opt(z.string()),
    sakeIntro: opt(z.string()),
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
      }),
    ),
    sakeView: z.preprocess(blank, z.enum(['grid', 'list']).default('grid')),
  }),
});

export const collections = { sake, profile, home, site };
