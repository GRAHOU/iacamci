import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { getPrismaClient } from "@/lib/db";
import { photos } from "@/lib/photos";
import type { NewsPostStatus } from "@/generated/prisma/client";

/** Étiquette de cache des articles publiés. */
export const NEWS_TAG = "news-posts";

export const NEWS_LIMITS = {
  titleMin: 3,
  titleMax: 140,
  slugMax: 60,
  excerptMin: 20,
  excerptMax: 240,
  bodyMin: 50,
  bodyMax: 20000,
} as const;

export const NEWS_STATUSES = ["DRAFT", "PUBLISHED"] as const satisfies readonly NewsPostStatus[];

export const newsStatusLabels: Record<NewsPostStatus, string> = {
  DRAFT: "Brouillon",
  PUBLISHED: "Publié",
};

export function isNewsStatus(value: string): value is NewsPostStatus {
  return (NEWS_STATUSES as readonly string[]).includes(value);
}

export type PhotoKey = keyof typeof photos;

/** Photos du site proposées pour illustrer un article. */
export const NEWS_PHOTOS: { value: PhotoKey; label: string }[] = [
  { value: "academy", label: "Étudiants en plein air" },
  { value: "build", label: "Équipe en réunion" },
  { value: "opportunities", label: "Professionnels autour d’ordinateurs" },
  { value: "community", label: "Trois personnes devant un ordinateur" },
  { value: "coding", label: "Jeune femme au travail" },
];

export function isPhotoKey(value: string): value is PhotoKey {
  return Object.hasOwn(photos, value);
}

export function newsPhoto(key: string | null) {
  return key && isPhotoKey(key) ? photos[key] : null;
}

/** Découpe le texte brut d’un article en paragraphes (séparés par une ligne vide). */
export function toParagraphs(body: string) {
  return body
    .split(/\r?\n\s*\r?\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

export type PublicNewsPost = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  photo: string | null;
  publishedAt: Date;
};

function reportUnavailable(error: unknown) {
  const errorType = error instanceof Error ? error.name : "Unknown error";
  console.error(`News posts unavailable (${errorType})`);
}

/** Articles publiés, du plus récent au plus ancien. Liste vide si la base est indisponible. */
export async function getPublishedPosts(limit: number): Promise<PublicNewsPost[]> {
  "use cache";
  cacheTag(NEWS_TAG);
  cacheLife("hours");

  try {
    const posts = await getPrismaClient().newsPost.findMany({
      where: { status: "PUBLISHED", publishedAt: { not: null } },
      orderBy: { publishedAt: "desc" },
      take: limit,
      select: { id: true, title: true, slug: true, excerpt: true, photo: true, publishedAt: true },
    });
    return posts.map((post) => ({ ...post, publishedAt: post.publishedAt ?? new Date(0) }));
  } catch (error) {
    reportUnavailable(error);
    return [];
  }
}

export async function getPublishedPost(slug: string) {
  "use cache";
  cacheTag(NEWS_TAG);
  cacheLife("hours");

  try {
    const post = await getPrismaClient().newsPost.findFirst({
      where: { slug, status: "PUBLISHED", publishedAt: { not: null } },
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        body: true,
        photo: true,
        publishedAt: true,
        updatedAt: true,
      },
    });
    return post && { ...post, publishedAt: post.publishedAt ?? new Date(0) };
  } catch (error) {
    reportUnavailable(error);
    return null;
  }
}

export async function getNewsPostsForAdmin() {
  return getPrismaClient().newsPost.findMany({
    orderBy: [{ status: "asc" }, { updatedAt: "desc" }],
    take: 100,
    select: {
      id: true,
      title: true,
      slug: true,
      status: true,
      publishedAt: true,
      updatedAt: true,
      author: { select: { name: true } },
    },
  });
}

export async function getNewsPostForAdmin(id: string) {
  return getPrismaClient().newsPost.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      slug: true,
      excerpt: true,
      body: true,
      photo: true,
      status: true,
      publishedAt: true,
      createdAt: true,
      updatedAt: true,
      author: { select: { name: true } },
    },
  });
}
