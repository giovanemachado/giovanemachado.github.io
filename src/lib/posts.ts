import { getCollection, type CollectionEntry } from 'astro:content';
import type { Lang } from '@/i18n';

const LANG_FILE: Record<string, Lang> = {
  pt: 'pt-br',
  en: 'en-us',
};

// Games are regular posts with `type: game`. Set to true to publish game
// posts and re-enable the "my games" section.
export const GAMES_ENABLED = false;

// The sidebar "posts" box lists the most recent posts. Set to false to hide
// only that box; the posts themselves and the /posts/ archive stay live.
export const BLOGS_ENABLED = true;

// Number of entries shown in each sidebar list before the "see full list" link.
export const SIDEBAR_LIMIT = 3;

export type PostEntry = CollectionEntry<'posts'>;

export interface PostSummary {
  entry: PostEntry;
  slug: string;
  lang: Lang;
}

export const parsePostId = (id: string): { slug: string; lang: Lang } => {
  const [slug, file] = id.split('/');
  const lang = LANG_FILE[file];
  if (!slug || !lang) throw new Error(`Invalid post id: ${id}`);
  return { slug, lang };
};

export const postsFor = async (lang: Lang): Promise<PostSummary[]> =>
  (await getCollection('posts'))
    .map((entry) => ({ entry, ...parsePostId(entry.id) }))
    .filter((post) => post.lang === lang)
    .filter((post) => GAMES_ENABLED || post.entry.data.type !== 'game');

// Newest first, then slug for stable ties.
export const recentPostsFor = async (lang: Lang): Promise<PostSummary[]> =>
  (await postsFor(lang)).sort(
    (a, b) =>
      b.entry.data.date.localeCompare(a.entry.data.date) ||
      a.slug.localeCompare(b.slug),
  );

// Recent posts eligible for the sidebar "posts" box. Individual posts can opt
// out with `sidebar: false` without leaving the archive or their own route.
export const sidebarPostsFor = async (lang: Lang): Promise<PostSummary[]> =>
  (await recentPostsFor(lang)).filter((post) => post.entry.data.sidebar !== false);

export const gamesFor = async (lang: Lang): Promise<PostSummary[]> =>
  (await postsFor(lang)).filter((post) => post.entry.data.type === 'game');

// Newest first, then slug for stable ties.
export const recentGamesFor = async (lang: Lang): Promise<PostSummary[]> =>
  (await gamesFor(lang)).sort(
    (a, b) =>
      b.entry.data.date.localeCompare(a.entry.data.date) ||
      a.slug.localeCompare(b.slug),
  );

export const postPath = (lang: Lang, slug: string): string =>
  `${lang === 'en-us' ? '/en' : ''}/posts/${slug}/`;

export const archivePath = (lang: Lang): string =>
  `${lang === 'en-us' ? '/en' : ''}/posts/`;

export const gamesArchivePath = (lang: Lang): string =>
  `${lang === 'en-us' ? '/en' : ''}/my-games/`;

// Items are stored in display order; the sidebar just takes the first few.
export const topItems = (
  items: [string, number][] | undefined,
  count = SIDEBAR_LIMIT,
): [string, number][] => (items ?? []).slice(0, count);
