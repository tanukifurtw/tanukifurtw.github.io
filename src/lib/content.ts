import type { ImageMetadata } from 'astro';
import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { marked } from 'marked';
import sanitizeHtml from 'sanitize-html';
import { safeHref } from './url';
import { DEFAULT_LOCALE, LOCALES, localePath, localizeHref, pick, type Locale } from './i18n';

export async function getSite() {
  const entry = await getEntry('site', 'site');
  if (!entry) throw new Error('Missing src/content/settings/site.md');
  return entry;
}

export async function getProfile() {
  const entry = await getEntry('profile', 'profile');
  if (!entry) throw new Error('Missing src/content/settings/profile.md');
  return entry;
}

export async function getHome() {
  const entry = await getEntry('home', 'home');
  if (!entry) throw new Error('Missing src/content/settings/home.md');
  return entry;
}

type SakeEntry = CollectionEntry<'sake'>;
/** A sake entry that is on the public site: not a draft, and has a main photo. */
export type PublishedSake = SakeEntry & { data: SakeEntry['data'] & { image: ImageMetadata } };

const warned = new Set<string>();
const isPublished = (entry: SakeEntry): entry is PublishedSake => {
  if (entry.data.draft) return false;
  if (!entry.data.image) {
    if (!warned.has(entry.id)) console.warn(`[sake] "${entry.id}" has no main photo, so it is hidden.`);
    warned.add(entry.id);
    return false;
  }
  return true;
};

// CMS filenames start with the creation date, e.g. 2026-11-04-dassai-45.
const dateFromId = (id: string) => {
  const m = /^(\d{4}-\d{2}-\d{2})/.exec(id);
  return m ? new Date(`${m[1]}T00:00:00Z`) : undefined;
};

/**
 * The single source of published entries for every page, listing and route.
 * Drafts excluded; blank dates fall back to the filename date; newest first, undated last, ties by id.
 */
export async function getSake(): Promise<PublishedSake[]> {
  const all = (await getCollection('sake')).filter(isPublished).map((entry) => ({
    ...entry,
    data: { ...entry.data, date: entry.data.date ?? dateFromId(entry.id) },
  }));
  return all.sort(
    (a, b) => (b.data.date?.getTime() ?? 0) - (a.data.date?.getTime() ?? 0) || a.id.localeCompare(b.id),
  );
}

export const sakeUrl = (entry: SakeEntry, locale: Locale = DEFAULT_LOCALE) => localePath(locale, `/sake/${entry.id}/`);

export type FoodEntry = CollectionEntry<'food'>;

/**
 * Published food entries for every page, listing and route. Same rules as sake: drafts excluded, blank dates fall back
 * to the filename date, newest first, undated last, ties by id. Unlike sake, an entry without a main photo is shown.
 */
export async function getFood(): Promise<FoodEntry[]> {
  const all = (await getCollection('food', (entry) => !entry.data.draft)).map((entry) => ({
    ...entry,
    data: { ...entry.data, date: entry.data.date ?? dateFromId(entry.id) },
  }));
  return all.sort(
    (a, b) => (b.data.date?.getTime() ?? 0) - (a.data.date?.getTime() ?? 0) || a.id.localeCompare(b.id),
  );
}

export const foodUrl = (entry: FoodEntry, locale: Locale = DEFAULT_LOCALE) => localePath(locale, `/food/${entry.id}/`);

type PageEntry = CollectionEntry<'pages'>;

/**
 * Page filenames that would clash with the site's own addresses (/sake/, /404/, language prefixes, built assets)
 * or that are kept for later use. The CMS refuses titles that become these names (pattern on the page title in
 * .pages.yml). If one gets through anyway (e.g. a filename typed by hand), the page is published at "<name>-page"
 * instead, so nothing disappears.
 */
export const RESERVED_PAGE_NAMES = new Set([
  'sake',
  'food',
  'index',
  '404',
  'pages',
  '_astro',
  'favicon',
  'robots',
  ...LOCALES,
  'ja',
  'zh',
]);

/** The address segment for a page: its filename, or "<name>-page" (then "-2", "-3"...) when the name is taken. */
const slugs = new Map<string, string>();
const warnedPages = new Set<string>();

function assignSlugs(ids: string[]) {
  const taken = new Set([...ids.filter((id) => !RESERVED_PAGE_NAMES.has(id)), ...RESERVED_PAGE_NAMES]);
  for (const id of ids) {
    if (!RESERVED_PAGE_NAMES.has(id)) {
      slugs.set(id, id);
      continue;
    }
    let slug = `${id}-page`;
    for (let n = 2; taken.has(slug); n++) slug = `${id}-page-${n}`;
    taken.add(slug);
    slugs.set(id, slug);
    if (!warnedPages.has(id)) {
      console.warn(`[pages] "${id}" is a reserved address, so this page is published at /${slug}/ instead. Rename it in Pages CMS.`);
      warnedPages.add(id);
    }
  }
}

/** Published owner pages (drafts excluded), in filename order. The single source for routes, cards and the menu. */
export async function getPages(): Promise<PageEntry[]> {
  const pages = (await getCollection('pages', (entry) => !entry.data.draft)).sort((a, b) => a.id.localeCompare(b.id));
  assignSlugs(pages.map((p) => p.id));
  return pages;
}

export const pageSlug = (entry: PageEntry) => slugs.get(entry.id) ?? entry.id;

export const pageUrl = (entry: PageEntry, locale: Locale = DEFAULT_LOCALE) => localePath(locale, `/${pageSlug(entry)}/`);

/** A CSS-safe view-transition name shared by a card's image and the page it opens. */
export const SAKE_AREA_TRANSITION = 'vt-sake-area';
export const FOOD_AREA_TRANSITION = 'vt-food-area';

export const transitionName = (kind: 'page' | 'sake' | 'food', id: string) =>
  `vt-${kind}-${id.replace(/[^a-zA-Z0-9_-]/g, '-')}`;

/** The CMS stores a picked page as its file path (src/content/pages/travel.md); older content may hold just the id. */
const pageId = (ref: string) => ref.replace(/\\/g, '/').split('/').pop()!.replace(/\.md$/, '');

export interface LinkItem {
  kind: 'page' | 'sake' | 'food' | 'link';
  page?: string;
  url?: string;
  title?: string;
  titleEn?: string;
  label?: string;
  labelEn?: string;
  summary?: string;
  summaryEn?: string;
  image?: ImageMetadata;
}

export interface ResolvedLink {
  href: string;
  title: string;
  /** Set when the title or summary is shown in the original language on a translated page. */
  lang?: string;
  summary?: string;
  image?: ImageMetadata;
  external: boolean;
  /** Set for links to a page or the sake area, so the card image can morph into the destination. */
  transition?: string;
}

export interface SakeArea {
  title?: string;
  titleEn?: string;
  cover?: ImageMetadata;
}

/**
 * Turns a CMS card or menu item into a link in the given language. Returns undefined for anything that can't be shown
 * (a draft or deleted page, a link without an address), so the owner's mistakes skip an item instead of failing the build.
 * Text prefers the item's own wording, then the linked page's, each in English when translated.
 */
export function resolveLink(
  item: LinkItem,
  pages: PageEntry[],
  sakeArea: SakeArea = {},
  locale: Locale = DEFAULT_LOCALE,
  foodArea: SakeArea = {},
): ResolvedLink | undefined {
  const own = pick(locale, item.title ?? item.label, item.titleEn ?? item.labelEn);
  const ownSummary = pick(locale, item.summary, item.summaryEn);
  if (item.kind === 'food') {
    // Same as the sake area: the card image falls back to the food page cover, and morphs into it when there is one.
    const title = own.text ? own : pick(locale, foodArea.title, foodArea.titleEn);
    return {
      href: localePath(locale, '/food/'),
      title: title.text ?? 'Food',
      lang: title.lang ?? ownSummary.lang,
      summary: ownSummary.text,
      image: item.image ?? foodArea.cover,
      external: false,
      transition: foodArea.cover ? FOOD_AREA_TRANSITION : undefined,
    };
  }
  if (item.kind === 'sake') {
    // Like page cards: the card image falls back to the sake page cover, and morphs into it when the page has one.
    const title = own.text ? own : pick(locale, sakeArea.title, sakeArea.titleEn);
    return {
      href: localePath(locale, '/sake/'),
      title: title.text ?? 'Sake',
      lang: title.lang ?? ownSummary.lang,
      summary: ownSummary.text,
      image: item.image ?? sakeArea.cover,
      external: false,
      transition: sakeArea.cover ? SAKE_AREA_TRANSITION : undefined,
    };
  }
  if (item.kind === 'link') {
    // Unsafe or unusable addresses (javascript:, data:, typos) drop the card or menu item.
    const url = safeHref(item.url);
    if (!url) return undefined;
    return {
      href: localizeHref(locale, url),
      title: own.text ?? item.url!,
      lang: own.lang ?? ownSummary.lang,
      summary: ownSummary.text,
      image: item.image,
      external: /^https?:/i.test(url),
    };
  }
  const page = item.page && pages.find((p) => p.id === pageId(item.page!));
  if (!page) return undefined;
  const title = own.text ? own : pick(locale, page.data.title, page.data.titleEn);
  const summary = ownSummary.text ? ownSummary : pick(locale, page.data.summary, page.data.summaryEn);
  return {
    href: pageUrl(page, locale),
    title: title.text ?? page.id,
    lang: title.lang ?? summary.lang,
    summary: summary.text,
    image: item.image ?? page.data.cover,
    external: false,
    transition: transitionName('page', page.id),
  };
}

/**
 * What rich text may contain once rendered: ordinary formatting, links and images, nothing executable.
 * Scripts, styles, iframes, forms, event handlers (onclick=...) and javascript:/data: links are removed,
 * so HTML pasted into the editor by accident can't run on the site.
 */
const SAFE_HTML: sanitizeHtml.IOptions = {
  allowedTags: [...sanitizeHtml.defaults.allowedTags, 'img'],
  allowedAttributes: {
    a: ['href', 'title'],
    img: ['src', 'alt', 'title', 'width', 'height'],
    '*': ['lang'],
  },
  allowedSchemes: ['http', 'https', 'mailto'],
  allowedSchemesAppliedToAttributes: ['href', 'src'],
  allowProtocolRelative: false,
};

/**
 * Renders rich text stored in front matter (section text, English bio and review) as sanitized HTML. Links the owner
 * typed to pages on this site are moved into the page's language, e.g. /example/ becomes /en/example/ on English pages.
 */
export const md = (text: string | undefined, locale: Locale = DEFAULT_LOCALE) =>
  text
    ? sanitizeHtml(marked.parse(text, { async: false }) as string, SAFE_HTML).replace(
        /href="([^"]*)"/g,
        (_, href: string) => `href="${localizeHref(locale, href)}"`,
      )
    : '';

export const formatDate = (d: Date, locale = 'en-GB') =>
  d.toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
