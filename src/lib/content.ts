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

/** Renders rich text stored in front matter (homepage text sections). */
export const md = (text: string | undefined) => (text ? (marked.parse(text, { async: false }) as string) : '');

export const formatDate = (d: Date) =>
  d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
