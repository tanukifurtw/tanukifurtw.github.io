import type { CollectionEntry } from 'astro:content';

/**
 * How much of a page's own text has an English twin: drives the notice on English addresses.
 * "full" shows nothing, "partial" says some parts are still in the original language, "none" says none is translated.
 * Names (people, brands, bottles) are left out, because they are often the same in both languages.
 */
export type TranslationStatus = 'full' | 'partial' | 'none';

type Text = string | undefined;
type Pair = [original: Text, english: Text];
type Sections = CollectionEntry<'pages'>['data']['sections'];

export function statusOf(pairs: Pair[]): TranslationStatus {
  const needed = pairs.filter(([original]) => original?.trim());
  if (needed.length === 0) return 'full';
  const done = needed.filter(([, english]) => english?.trim()).length;
  if (done === needed.length) return 'full';
  return done === 0 ? 'none' : 'partial';
}

/** Every original/English text pair in the visible sections. */
export function sectionPairs(sections: Sections): Pair[] {
  return sections
    .filter((s) => !s.hidden)
    .flatMap((s): Pair[] => {
      const heading: Pair[] = 'heading' in s ? [[s.heading, s.headingEn]] : [];
      switch (s.type) {
        case 'cards':
          // Only wording typed on the card itself; text borrowed from a linked page is that page's business.
          return [...heading, ...s.items.flatMap((i): Pair[] => [[i.title, i.titleEn], [i.summary, i.summaryEn]])];
        case 'text':
        case 'imageText':
          return [...heading, [s.body, s.bodyEn]];
        case 'accordion':
          return [...heading, ...s.items.flatMap((i): Pair[] => [[i.title, i.titleEn], [i.body, i.bodyEn]])];
        case 'gallery':
          return [...heading, ...s.photos.flatMap((p): Pair[] => [[p.alt, p.altEn], [p.caption, p.captionEn]])];
        case 'quote':
          return [[s.text, s.textEn], [s.author, s.authorEn]];
        default:
          return heading;
      }
    });
}

export const pageStatus = (page: CollectionEntry<'pages'>) =>
  statusOf([[page.data.title, page.data.titleEn], [page.data.summary, page.data.summaryEn], ...sectionPairs(page.data.sections)]);

export const sakeStatus = (entry: CollectionEntry<'sake'>) =>
  statusOf([[entry.data.intro, entry.data.introEn], [entry.body, entry.data.reviewEn]]);

export const foodStatus = (entry: CollectionEntry<'food'>) =>
  statusOf([[entry.data.intro, entry.data.introEn], [entry.body, entry.data.reviewEn]]);

export const homeStatus = (home: CollectionEntry<'home'>, profile: CollectionEntry<'profile'>) =>
  statusOf([
    [profile.data.tagline, profile.data.taglineEn],
    [profile.body, profile.data.bioEn],
    ...sectionPairs(home.data.sections),
  ]);
