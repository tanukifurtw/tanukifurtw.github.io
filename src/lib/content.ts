import type { ImageMetadata } from 'astro';
import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { marked } from 'marked';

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

export const sakeUrl = (entry: SakeEntry) => `/sake/${entry.id}/`;

type PageEntry = CollectionEntry<'pages'>;

/**
 * Page filenames that would clash with the site's own addresses (/sake/, /404/, built assets) or that are kept
 * for later use. A page with one of these names is left off the site instead of breaking the build.
 */
export const RESERVED_PAGE_NAMES = new Set(['sake', 'index', '404', 'pages', '_astro', 'favicon', 'robots']);

const warnedPages = new Set<string>();
const hasAllowedName = (entry: PageEntry) => {
  if (!RESERVED_PAGE_NAMES.has(entry.id)) return true;
  if (!warnedPages.has(entry.id)) {
    console.warn(`[pages] "${entry.id}" is a reserved address, so this page is hidden. Create it again with another name.`);
    warnedPages.add(entry.id);
  }
  return false;
};

/** Published owner pages (drafts and reserved names excluded), in filename order. The single source for routes, cards and the menu. */
export async function getPages(): Promise<PageEntry[]> {
  return (await getCollection('pages', (entry) => !entry.data.draft && hasAllowedName(entry))).sort((a, b) =>
    a.id.localeCompare(b.id),
  );
}

export const pageUrl = (entry: PageEntry) => `/${entry.id}/`;

/** A CSS-safe view-transition name shared by a card's image and the page it opens. */
export const SAKE_AREA_TRANSITION = 'vt-sake-area';

export const transitionName = (kind: 'page' | 'sake', id: string) =>
  `vt-${kind}-${id.replace(/[^a-zA-Z0-9_-]/g, '-')}`;

/** The CMS stores a picked page as its file path (src/content/pages/travel.md); older content may hold just the id. */
const pageId = (ref: string) => ref.replace(/\\/g, '/').split('/').pop()!.replace(/\.md$/, '');

export interface LinkItem {
  kind: 'page' | 'sake' | 'link';
  page?: string;
  url?: string;
  title?: string;
  label?: string;
  summary?: string;
  image?: ImageMetadata;
}

export interface ResolvedLink {
  href: string;
  title: string;
  summary?: string;
  image?: ImageMetadata;
  external: boolean;
  /** Set for links to a page or the sake area, so the card image can morph into the destination. */
  transition?: string;
}

/**
 * Turns a CMS card or menu item into a link. Returns undefined for anything that can't be shown
 * (a draft or deleted page, a link without an address), so the owner's mistakes skip an item instead of failing the build.
 */
export interface SakeArea {
  title?: string;
  cover?: ImageMetadata;
}

export function resolveLink(item: LinkItem, pages: PageEntry[], sakeArea: SakeArea = {}): ResolvedLink | undefined {
  const text = item.title ?? item.label;
  if (item.kind === 'sake') {
    // Like page cards: the card image falls back to the sake page cover, and morphs into it when the page has one.
    return {
      href: '/sake/',
      title: text ?? sakeArea.title ?? 'Sake',
      summary: item.summary,
      image: item.image ?? sakeArea.cover,
      external: false,
      transition: sakeArea.cover ? SAKE_AREA_TRANSITION : undefined,
    };
  }
  if (item.kind === 'link') {
    if (!item.url) return undefined;
    return {
      href: item.url,
      title: text ?? item.url,
      summary: item.summary,
      image: item.image,
      external: /^https?:/i.test(item.url),
    };
  }
  const page = item.page && pages.find((p) => p.id === pageId(item.page!));
  if (!page) return undefined;
  return {
    href: pageUrl(page),
    title: text ?? page.data.title,
    summary: item.summary ?? page.data.summary,
    image: item.image ?? page.data.cover,
    external: false,
    transition: transitionName('page', page.id),
  };
}

/** Renders rich text stored in front matter (section text blocks). */
export const md = (text: string | undefined) => (text ? (marked.parse(text, { async: false }) as string) : '');

export const formatDate = (d: Date, locale = 'en-GB') =>
  d.toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
