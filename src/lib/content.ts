/* Content access for pages. Reads published entries from Strapi when
   STRAPI_URL is set, otherwise from content/content.json (the same file
   that is imported into Strapi). Both sources share the shapes below. */

import type { Era, Field, Profile } from '@/types';
import localContent from '../../content/content.json';
import {
  cmsEnabled,
  findAll,
  findSingle,
  labels,
  toMedia,
  toMediaList,
  type Media,
  type StrapiLabel,
  type StrapiMedia,
} from './strapi';

const LOCAL = localContent as unknown as Record<string, unknown>;

async function collection<T>(uid: string, endpoint: string): Promise<T[]> {
  return cmsEnabled ? findAll<T>(endpoint) : ((LOCAL[uid] ?? []) as T[]);
}

async function single<T>(uid: string, endpoint: string): Promise<T | null> {
  return cmsEnabled ? findSingle<T>(endpoint) : ((LOCAL[uid] ?? null) as T | null);
}

/* Each source is read once per build. In development every request reads
   afresh so edits in Strapi show up, and a failed read is never kept. */
function once<T>(load: () => Promise<T>): () => Promise<T> {
  if (process.env.NODE_ENV === 'development') return load;
  let promise: Promise<T> | undefined;
  return () =>
    (promise ??= load().catch((err) => {
      promise = undefined;
      throw err;
    }));
}

const bySlug = <T extends { slug: string }>(list: T[], slug: string) => list.find((x) => x.slug === slug);

/* ---------- Notable Griersons ---------- */

interface RawProfile {
  slug: string;
  fullName: string;
  shortName: string;
  surname: string;
  era: Era | null;
  schoolNumber: string | null;
  set: number | null;
  fields: StrapiLabel[];
  heroTags: StrapiLabel[];
  distinctions: StrapiLabel[];
  achievements: StrapiLabel[];
  bio: string;
  pullQuote: { text: string; attribution: string | null; source: string | null } | null;
  photo: StrapiMedia | null;
  gallery: StrapiMedia[] | null;
}

function toProfile(p: RawProfile): Profile {
  return {
    slug: p.slug,
    fullName: p.fullName,
    shortName: p.shortName,
    surname: p.surname,
    era: p.era ?? null,
    fields: labels(p.fields) as Field[],
    meta: {
      schoolNumber: p.schoolNumber ?? '',
      set: p.set ?? 0,
      distinctions: labels(p.distinctions),
    },
    heroTags: labels(p.heroTags),
    achievements: (p.achievements ?? []).map(({ label }) => ({ label })),
    bio: p.bio.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean),
    pullQuote: p.pullQuote
      ? { text: p.pullQuote.text, attribution: p.pullQuote.attribution ?? '', source: p.pullQuote.source ?? '' }
      : undefined,
    photo: toMedia(p.photo)?.url,
    gallery: toMediaList(p.gallery),
  };
}

export const getProfiles = once(async () =>
  (await collection<RawProfile>('api::profile.profile', 'profiles'))
    .map(toProfile)
    .sort((a, b) => surnameOf(a).localeCompare(surnameOf(b)))
);

function surnameOf(p: Profile): string {
  return p.surname ?? p.fullName.split(' ').at(-1)!;
}

export function profileInitial(p: Profile): string {
  return surnameOf(p)[0].toUpperCase();
}

export async function getProfileBySlug(slug: string): Promise<Profile | undefined> {
  return bySlug(await getProfiles(), slug);
}

export async function getAdjacentProfiles(
  slug: string
): Promise<{ prev: Profile | null; next: Profile | null }> {
  const sorted = await getProfiles();
  const idx = sorted.findIndex((p) => p.slug === slug);
  return {
    prev: idx > 0 ? sorted[idx - 1] : null,
    next: idx >= 0 && idx < sorted.length - 1 ? sorted[idx + 1] : null,
  };
}

/* ---------- Grier House History ---------- */

export interface HistoryArticle {
  slug: string;
  title: string;
  excerpt: string;
  /* Markdown */
  body: string;
  era: string;
  category: string;
  readingTime: number;
}

interface RawArticle {
  slug: string;
  title: string;
  section: string;
  excerpt: string | null;
  body: string;
  era: string | null;
  category: string | null;
  order: number | null;
}

const WORDS_PER_MINUTE = 200;

function readingTime(markdown: string): number {
  return Math.max(1, Math.round(markdown.split(/\s+/).length / WORDS_PER_MINUTE));
}

export const getHistoryArticles = once(async () =>
  (await collection<RawArticle>('api::article.article', 'articles'))
    .filter((a) => a.section === 'History')
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map<HistoryArticle>((a) => ({
      slug: a.slug,
      title: a.title,
      excerpt: a.excerpt ?? '',
      body: a.body,
      era: a.era ?? '',
      category: a.category ?? 'History',
      readingTime: readingTime(a.body),
    }))
);

export async function getHistoryArticle(slug: string): Promise<HistoryArticle | undefined> {
  return bySlug(await getHistoryArticles(), slug);
}

/* ---------- Timeline ---------- */

export interface TimelineMilestone {
  year: number;
  title: string;
  body: string;
  category: 'Founding' | 'Academic' | 'Sport' | 'National' | 'Notable Grierson' | 'Museum';
}

export const getTimeline = once(async () =>
  (await collection<TimelineMilestone>('api::timeline-event.timeline-event', 'timeline-events')).sort(
    (a, b) => a.year - b.year
  )
);

/* ---------- Traditions ---------- */

export interface Tradition {
  slug: string;
  title: string;
  category: 'Literary' | 'Sport' | 'Leadership' | 'Cultural' | 'Academic' | 'Social';
  era: string | null;
  description: string;
  /* Markdown */
  body: string | null;
  icon: string;
  featured: boolean;
  order: number;
  photos: Media[];
  audio?: Media;
  videos: Media[];
}

export const getTraditions = once(async () =>
  (
    await collection<Omit<Tradition, 'audio' | 'videos' | 'photos'> & { audio?: StrapiMedia | null; videos?: StrapiMedia[] | null; photos?: StrapiMedia[] | null }>(
      'api::tradition.tradition',
      'traditions'
    )
  )
    .sort((a, b) => a.order - b.order)
    .map<Tradition>((t) => ({ ...t, audio: toMedia(t.audio), videos: toMediaList(t.videos), photos: toMediaList(t.photos) }))
);

/* ---------- Dare to Learn ---------- */

export interface Excerpt {
  slug: string;
  title: string;
  excerpt: string;
  /* Markdown */
  body: string;
}

export interface DareToLearnBook {
  title: string;
  description: string;
  purchaseLinks: { label: string; url: string }[];
}

export const getExcerpts = once(async () =>
  (await collection<Excerpt>('api::dare-to-learn-excerpt.dare-to-learn-excerpt', 'dare-to-learn-excerpts')).sort(
    (a, b) => a.title.localeCompare(b.title)
  )
);

export async function getExcerpt(slug: string): Promise<Excerpt | undefined> {
  return bySlug(await getExcerpts(), slug);
}

export const getDareToLearnBook = once(async () =>
  single<DareToLearnBook>('api::dare-to-learn-book.dare-to-learn-book', 'dare-to-learn-book')
);

/* ---------- Extracurricular Activities ---------- */

export interface Activity {
  slug: string;
  title: string;
  summary: string;
  /* Markdown */
  body: string;
  photos: Media[];
  videos: Media[];
}

interface RawActivity extends Omit<Activity, 'photos' | 'videos'> {
  order: number;
  photos: StrapiMedia[] | null;
  videos: StrapiMedia[] | null;
}

export const getActivities = once(async () =>
  (await collection<RawActivity>('api::extracurricular-activity.extracurricular-activity', 'extracurricular-activities'))
    .sort((a, b) => a.order - b.order)
    .map<Activity>((a) => ({ ...a, photos: toMediaList(a.photos), videos: toMediaList(a.videos) }))
);

/* ---------- Archives ---------- */

export type ArchiveType = 'Photo' | 'Video' | 'Document' | 'Artefact';

export interface ArchiveItem {
  id: string;
  title: string;
  type: ArchiveType;
  era: Era | null;
  year: string | null;
  description: string | null;
  credit: string | null;
  media?: Media;
}

interface RawArchiveItem extends Omit<ArchiveItem, 'id' | 'media'> {
  media: StrapiMedia | null;
}

export const getArchiveItems = once(async () =>
  (await collection<RawArchiveItem>('api::archive-item.archive-item', 'archive-items'))
    .map<ArchiveItem>((item, i) => ({ ...item, id: String(i), media: toMedia(item.media, item.title) }))
    .sort((a, b) => (a.year ?? '9999').localeCompare(b.year ?? '9999') || a.title.localeCompare(b.title))
);

/* ---------- Home and Museum pages ---------- */

export interface HomePage {
  welcomeTitle: string;
  /* Markdown */
  welcomeText: string;
  featuredPhotos: Media[];
  introVideo?: Media;
  /* "Please support" appeal */
  supportTitle?: string | null;
  supportIntro?: string | null;
  /* Markdown */
  supportBooks?: string | null;
  supportMoney?: string | null;
  supportBank?: { accountName: string; bankName: string; accountNumber: string } | null;
  supportSignature?: string | null;
}

export const getHomePage = once(async () => {
  const raw = await single<
    Omit<HomePage, 'featuredPhotos' | 'introVideo'> & {
      featuredPhotos: StrapiMedia[] | null;
      introVideo: StrapiMedia | null;
    }
  >('api::home-page.home-page', 'home-page');
  return raw
    ? { ...raw, featuredPhotos: toMediaList(raw.featuredPhotos), introVideo: toMedia(raw.introVideo) }
    : null;
});

export interface MuseumPage {
  intro: string;
  /* Markdown */
  history: string;
  goals: string;
  introVideos: Media[];
  galleryImages: Media[];
  creatingTheMuseumTitle: string;
  creatingTheMuseumMedia: Media[];
  sculpturePhotos: Media[];
  trophyPhotos: Media[];
}

export const getMuseumPage = once(async () => {
  const raw = await single<
    Omit<MuseumPage, 'galleryImages' | 'creatingTheMuseumMedia' | 'introVideos' | 'sculpturePhotos' | 'trophyPhotos'> & {
      introVideos: StrapiMedia[] | null;
      galleryImages: StrapiMedia[] | null;
      creatingTheMuseumMedia: StrapiMedia[] | null;
      sculpturePhotos: StrapiMedia[] | null;
      trophyPhotos: StrapiMedia[] | null;
    }
  >('api::museum-library-page.museum-library-page', 'museum-library-page');
  return raw
    ? {
        ...raw,
        introVideos: toMediaList(raw.introVideos),
        galleryImages: toMediaList(raw.galleryImages),
        creatingTheMuseumMedia: toMediaList(raw.creatingTheMuseumMedia),
        sculpturePhotos: toMediaList(raw.sculpturePhotos),
        trophyPhotos: toMediaList(raw.trophyPhotos),
      }
    : null;
});

/* ---------- Contact page ---------- */

export interface ContactPage {
  intro: string | null;
  emails: { address: string; title: string; purpose: string | null; handledBy: string | null }[];
  address: string | null;
  /* Markdown */
  openingHours: string | null;
  officers: { name: string; set: string | null; role: string }[];
  mapQuery: string | null;
}

export const getContactPage = once(async () => single<ContactPage>('api::contact-page.contact-page', 'contact-page'));

/* ---------- Original art works in the Grier Museum ---------- */

export interface Artwork {
  slug: string;
  title: string;
  medium: string | null;
  artist: string | null;
  year: string | null;
  description: string | null;
  image?: Media;
}

export const getArtworks = once(async () =>
  (
    await collection<Omit<Artwork, 'image'> & { order: number; image: StrapiMedia | null }>(
      'api::artwork.artwork',
      'artworks'
    )
  )
    .sort((a, b) => a.order - b.order)
    .map<Artwork>(({ order: _order, image, ...a }) => ({ ...a, image: toMedia(image, a.title) }))
);

/* ---------- News & Publications (filled by editors in Strapi) ---------- */

/* One entry on a publication page: Mustard Seed issue, newsletter issue,
   House Governor post or story. Pages show nothing until entries are published. */
export interface SubArticle {
  title: string;
  excerpt: string | null;
  body: string;
}

export interface PublicationEntry {
  key: string;
  title: string;
  /* small line above the title: date, season, volume, author */
  meta: string[];
  summary: string | null;
  /* Markdown */
  body: string | null;
  /* For newsletter issues: individual articles parsed from the body */
  articles?: SubArticle[];
  image?: Media;
  pdfUrl?: string;
}

const byNewest = (a: { sortKey: string }, b: { sortKey: string }) => b.sortKey.localeCompare(a.sortKey);
const strip = <T extends { sortKey: string }>({ sortKey: _s, ...rest }: T) => rest;

const MONTH_NUM: Record<string, number> = {
  January: 1, February: 2, March: 3, April: 4, May: 5, June: 6,
  July: 7, August: 8, September: 9, October: 10, November: 11, December: 12,
};

function parseNewsletterSections(body: string | null): SubArticle[] | null {
  if (!body) return null;
  const parts = body.split(/\n---\n/).map((s) => s.trim()).filter(Boolean);
  if (parts.length <= 1) return null;
  return parts.map((section) => {
    const headingMatch = section.match(/^##\s+(.+)\n([\s\S]*)$/);
    if (headingMatch) {
      const title = headingMatch[1].trim();
      const content = headingMatch[2].trim();
      return { title, excerpt: bodyExcerpt(content), body: content };
    }
    return { title: 'News Summary', excerpt: bodyExcerpt(section), body: section };
  });
}

function bodyExcerpt(body: string | null, maxLen = 220): string | null {
  if (!body) return null;
  const plain = body
    .replace(/^#+\s+/gm, '')
    .replace(/\*{1,3}([^*]+)\*{1,3}/g, '$1')
    .replace(/^[-*]\s+/gm, '')
    .replace(/^\d+\.\s+/gm, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^[-_]{3,}\s*$/gm, '')
    .replace(/\n{2,}/g, ' ')
    .replace(/\n/g, ' ')
    .trim();
  if (plain.length <= maxLen) return plain;
  const cut = plain.lastIndexOf(' ', maxLen);
  return plain.slice(0, cut > 0 ? cut : maxLen) + '…';
}

export const getMustardSeedIssues = once(async () =>
  (
    await collection<{
      title: string | null; year: number; volume: number | null; excerpt: string | null; pieces: number | null;
      pdf: StrapiMedia | null; cover: StrapiMedia | null;
    }>('api::mustard-seed-issue.mustard-seed-issue', 'mustard-seed-issues')
  )
    .map((i) => ({
      sortKey: String(i.year).padStart(4, '0') + String(i.volume ?? 0).padStart(4, '0'),
      key: `${i.year}-${i.volume ?? ''}`,
      title: i.title || `The Mustard Seed, ${i.year}`,
      meta: [String(i.year), i.volume ? `Volume ${i.volume}` : '', i.pieces ? `${i.pieces} pieces` : ''].filter(Boolean),
      summary: i.excerpt,
      body: null,
      image: toMedia(i.cover),
      pdfUrl: toMedia(i.pdf)?.url,
    }))
    .sort(byNewest)
    .map<PublicationEntry>(strip)
);

export const getNewsletterIssues = once(async () =>
  (
    await collection<{ headline: string; slug: string; season: string | null; year: number | null; body: string | null; pdf: StrapiMedia | null }>(
      'api::newsletter-issue.newsletter-issue',
      'newsletter-issues'
    )
  )
    .map((i) => {
      const articles = parseNewsletterSections(i.body) ?? undefined;
      return {
        sortKey: String(i.year ?? 0).padStart(4, '0') + String(MONTH_NUM[i.season ?? ''] ?? 0).padStart(2, '0'),
        key: i.slug,
        title: i.headline,
        meta: [i.season, i.year ? String(i.year) : null].filter((m): m is string => Boolean(m)),
        summary: articles ? null : bodyExcerpt(i.body),
        body: articles ? null : i.body,
        articles,
        pdfUrl: toMedia(i.pdf)?.url,
      };
    })
    .sort(byNewest)
    .map<PublicationEntry>(strip)
);

const longDate = (d: string | null) =>
  d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : null;

export const getDeskPosts = once(async () =>
  (
    await collection<{ title: string; slug: string; date: string | null; author: string | null; body: string; photo: StrapiMedia | null }>(
      'api::desk-post.desk-post',
      'desk-posts'
    )
  )
    .map((p) => ({
      sortKey: p.date ?? '',
      key: p.slug,
      title: p.title,
      meta: [longDate(p.date), p.author].filter((m): m is string => Boolean(m)),
      summary: bodyExcerpt(p.body),
      body: p.body,
      image: toMedia(p.photo),
    }))
    .sort(byNewest)
    .map<PublicationEntry>(strip)
);

export const getStories = once(async () =>
  (
    await collection<{
      title: string; slug: string; author: string; set: number | null; excerpt: string | null; body: string;
      photo: StrapiMedia | null; publishedAt?: string;
    }>('api::story.story', 'stories')
  )
    .map((s) => ({
      sortKey: s.publishedAt ?? '',
      key: s.slug,
      title: s.title,
      meta: [s.author, s.set ? `Grierson \u2019${String(s.set).slice(-2)} set` : null].filter((m): m is string => Boolean(m)),
      summary: s.excerpt,
      body: s.body,
      image: toMedia(s.photo),
    }))
    .sort(byNewest)
    .map<PublicationEntry>(strip)
);

