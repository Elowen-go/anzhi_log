import { defineQuery } from 'groq';
import { sanityClient } from 'sanity:client';
import { createImageUrlBuilder } from '@sanity/image-url';
import type { Article, Friend, Photo, Project } from '../data/content';
import type { TypedObject } from 'astro-portabletext/types';

const imageBuilder = createImageUrlBuilder(sanityClient);
type ImageSource = Parameters<typeof imageBuilder.image>[0];

export function sanityImageUrl(source: ImageSource | undefined, width = 1600): string | undefined {
  if (!source) return undefined;
  return imageBuilder.image(source).width(width).auto('format').url();
}

type ArticleDocument = {
  title: string;
  slug: string;
  excerpt: string;
  category: Article['category'];
  tags?: string[];
  publishedAt: string;
  readingMinutes?: number;
  featured?: boolean;
  cover?: ImageSource;
  imageAlt?: string;
  imageCaption?: string;
  body?: TypedObject[];
};

type ProjectDocument = {
  title: string;
  slug: string;
  subtitle?: string;
  summary: string;
  status?: string;
  tags?: string[];
  artworkStyle?: Project['variant'];
  cover?: ImageSource;
  links?: Project['links'];
  body?: TypedObject[];
};

type PhotoDocument = {
  slug: string;
  title: string;
  image: ImageSource;
  alt: string;
  category: Photo['category'];
  date?: string;
  location?: string;
  note?: string;
  source?: string;
  sourceLabel?: string;
};

type FriendDocument = {
  name: string;
  url: string;
  description: string;
  category?: string;
  avatar?: ImageSource;
};

const ARTICLES_QUERY = defineQuery(`
  *[_type == "article" && defined(slug.current)]
    | order(coalesce(isPinned, false) desc, publishedAt desc) {
      title,
      "slug": slug.current,
      excerpt,
      "category": coalesce(categoryRef->title, category, "未分类"),
      tags,
      publishedAt,
      readingMinutes,
      "featured": isPinned,
      cover,
      "imageAlt": cover.altText,
      "imageCaption": cover.caption,
      body[]{
        ...
      }
    }
`);

const PROJECTS_QUERY = defineQuery(`
  *[_type == "project" && defined(slug.current)]
    | order(publishedAt desc, title asc) {
      title,
      "slug": slug.current,
      subtitle,
      "summary": coalesce(summary, ""),
      status,
      tags,
      "artworkStyle": coalesce(artworkStyle, "journal"),
      cover,
      links[]{label, url},
      body[]{...}
    }
`);

const ARTICLE_CATEGORIES_QUERY = defineQuery(`
  *[_type == "articleCategory" && defined(title)]
    | order(coalesce(order, 0) asc, title asc) {title}
`);

const PHOTO_CATEGORIES_QUERY = defineQuery(`
  *[_type == "photoCategory" && defined(title)]
    | order(coalesce(order, 0) asc, title asc) {title}
`);

const PHOTOS_QUERY = defineQuery(`
  *[_type == "photo" && defined(slug.current)]
    | order(takenAt desc, title asc) {
      "slug": slug.current,
      title,
      image,
      "alt": altText,
      "category": coalesce(categoryRef->title, category, "未分类"),
      "date": takenAt,
      "location": coalesce(location, "未填写"),
      "note": coalesce(note, ""),
      "source": sourceUrl,
      "sourceLabel": sourceLabel
    }
`);

const FRIENDS_QUERY = defineQuery(`
  *[_type == "friend" && coalesce(isVisible, true)] | order(order asc, name asc) {
    name,
    url,
    description,
    "category": coalesce(category, "其他"),
    avatar
  }
`);

const fetchCache = new Map<string, Promise<unknown>>();

async function fetchSanity<T>(query: string, fallback: T, collection: string): Promise<T> {
  const cached = import.meta.env.DEV ? undefined : fetchCache.get(collection);
  if (cached) return (await cached) as T;

  const request = Promise.race([
    sanityClient.fetch<T>(query),
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error('request timed out')), 2500)),
  ])
    .then((result) => result)
    .catch((error) => {
      console.warn(`[Sanity] ${collection} unavailable (${error instanceof Error ? error.message : 'request failed'}); using local examples.`);
      return fallback;
    });
  if (!import.meta.env.DEV) fetchCache.set(collection, request);
  return request;
}

async function getCategories(query: string, collection: string): Promise<string[]> {
  const categories = await fetchSanity<{title: string}[]>(query, [], collection);
  return [...new Set(categories.map(category => category.title))];
}

export function getArticleCategories(): Promise<string[]> {
  return getCategories(ARTICLE_CATEGORIES_QUERY, 'articleCategories');
}

export function getPhotoCategories(): Promise<string[]> {
  return getCategories(PHOTO_CATEGORIES_QUERY, 'photoCategories');
}

export async function getArticles(): Promise<Article[]> {
  try {
    const documents = await fetchSanity<ArticleDocument[]>(ARTICLES_QUERY, [], 'articles');
    if (!documents.length) return [];
    return documents.map((article) => ({
      slug: article.slug,
      title: article.title,
      excerpt: article.excerpt,
      category: article.category,
      tags: article.tags ?? [],
      date: article.publishedAt.slice(0, 10),
      minutes: article.readingMinutes ?? 5,
      image: sanityImageUrl(article.cover, 1400),
      imageAlt: article.imageAlt ?? '',
      imageCaption: article.imageCaption,
      featured: article.featured ?? false,
      sections: [],
      body: article.body ?? [],
    }));
  } catch { return []; }
}

export async function getProjects(): Promise<Project[]> {
  try {
    const documents = await fetchSanity<ProjectDocument[]>(PROJECTS_QUERY, [], 'projects');
    if (!documents.length) return [];
    return documents.map((project) => ({
      slug: project.slug,
      name: project.title,
      subtitle: project.subtitle ?? '',
      description: project.summary,
      tags: project.tags ?? [],
      status: project.status ?? '展示中',
      variant: project.artworkStyle ?? 'journal',
      links: project.links ?? [],
      details: [],
      body: project.body ?? [],
      image: sanityImageUrl(project.cover, 1600),
    }));
  } catch { return []; }
}

export async function getPhotos(): Promise<Photo[]> {
  try {
    const documents = await fetchSanity<PhotoDocument[]>(PHOTOS_QUERY, [], 'photos');
    if (!documents.length) return [];
    return documents.map((photo) => ({
      id: photo.slug,
      title: photo.title,
      src: sanityImageUrl(photo.image, 1800) ?? '',
      alt: photo.alt,
      category: photo.category,
      date: photo.date ?? '',
      location: photo.location ?? '未填写',
      note: photo.note ?? '',
      source: photo.source ?? '',
      sourceLabel: photo.sourceLabel,
    }));
  } catch { return []; }
}

export async function getFriends(): Promise<Friend[]> {
  try {
    const documents = await fetchSanity<FriendDocument[]>(FRIENDS_QUERY, [], 'friends');
    if (!documents.length) return [];
    const colors: Friend['color'][] = ['terracotta', 'sage', 'rose', 'sand'];
    return documents.map((friend, index) => ({
      name: friend.name,
      url: friend.url,
      initial: friend.name.slice(0, 1).toLocaleUpperCase(),
      description: friend.description,
      type: friend.category ?? '其他',
      color: colors[index % colors.length],
      avatar: sanityImageUrl(friend.avatar, 128),
    }));
  } catch { return []; }
}
