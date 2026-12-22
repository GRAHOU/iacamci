"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { isValidSlug, slugify } from "@/lib/categories";
import { getPrismaClient } from "@/lib/db";
import { isNewsStatus, isPhotoKey, NEWS_LIMITS as LIMITS, NEWS_TAG } from "@/lib/news";

export type NewsFormFields = {
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  photo: string;
  status: string;
};

export type NewsFormState = {
  error?: string;
  fields?: NewsFormFields;
};

function getStringField(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function validate(fields: NewsFormFields) {
  if (fields.title.length < LIMITS.titleMin || fields.title.length > LIMITS.titleMax) {
    return `Le titre doit contenir entre ${LIMITS.titleMin} et ${LIMITS.titleMax} caractères.`;
  }
  if (!fields.slug || fields.slug.length > LIMITS.slugMax || !isValidSlug(fields.slug)) {
    return "L’adresse de l’article ne peut contenir que des lettres minuscules sans accent, des chiffres et des tirets.";
  }
  if (fields.excerpt.length < LIMITS.excerptMin || fields.excerpt.length > LIMITS.excerptMax) {
    return `Le résumé doit contenir entre ${LIMITS.excerptMin} et ${LIMITS.excerptMax} caractères.`;
  }
  if (fields.body.length < LIMITS.bodyMin || fields.body.length > LIMITS.bodyMax) {
    return `Le texte doit contenir entre ${LIMITS.bodyMin} et ${LIMITS.bodyMax} caractères.`;
  }
  if (fields.photo && !isPhotoKey(fields.photo)) {
    return "Choisissez une photo dans la liste.";
  }
  if (!isNewsStatus(fields.status)) {
    return "Choisissez si l’article est publié ou reste en brouillon.";
  }
  return null;
}

function isUniqueConstraintError(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && error.code === "P2002";
}

class PostNotFoundError extends Error {}

export async function saveNewsPost(
  _previousState: NewsFormState,
  formData: FormData,
): Promise<NewsFormState> {
  const admin = await requireAdmin();

  const id = getStringField(formData, "id");
  const title = getStringField(formData, "title").trim().replace(/\s+/g, " ");
  const rawSlug = getStringField(formData, "slug").trim().toLowerCase();
  const fields: NewsFormFields = {
    title,
    slug: rawSlug || slugify(title),
    excerpt: getStringField(formData, "excerpt").trim().replace(/\s+/g, " "),
    body: getStringField(formData, "body").replace(/\r\n/g, "\n").trim(),
    photo: getStringField(formData, "photo"),
    status: getStringField(formData, "status"),
  };

  const error = validate(fields);
  if (error || !isNewsStatus(fields.status)) {
    return { error: error ?? "Article invalide.", fields };
  }
  const status = fields.status;

  const data = {
    title: fields.title,
    slug: fields.slug,
    excerpt: fields.excerpt,
    body: fields.body,
    photo: fields.photo || null,
    status,
  };

  try {
    await getPrismaClient().$transaction(async (tx) => {
      if (id) {
        const previous = await tx.newsPost.findUnique({
          where: { id },
          select: { title: true, slug: true, status: true, publishedAt: true },
        });
        if (!previous) {
          throw new PostNotFoundError();
        }
        // La date de publication est fixée à la première mise en ligne.
        const publishedAt =
          status === "PUBLISHED" ? (previous.publishedAt ?? new Date()) : previous.publishedAt;
        await tx.newsPost.update({
          where: { id },
          data: { ...data, publishedAt },
          select: { id: true },
        });
        const action =
          previous.status !== status
            ? status === "PUBLISHED"
              ? "news_post.published"
              : "news_post.unpublished"
            : "news_post.updated";
        await tx.auditLog.create({
          data: {
            actorId: admin.id,
            action,
            targetType: "NewsPost",
            targetId: id,
            details: {
              before: { title: previous.title, slug: previous.slug, status: previous.status },
              after: { title: data.title, slug: data.slug, status },
            },
          },
        });
      } else {
        const created = await tx.newsPost.create({
          data: {
            ...data,
            authorId: admin.id,
            publishedAt: status === "PUBLISHED" ? new Date() : null,
          },
          select: { id: true },
        });
        await tx.auditLog.create({
          data: {
            actorId: admin.id,
            action: status === "PUBLISHED" ? "news_post.published" : "news_post.created",
            targetType: "NewsPost",
            targetId: created.id,
            details: { title: data.title, slug: data.slug },
          },
        });
      }
    });
  } catch (error) {
    if (error instanceof PostNotFoundError) {
      return { error: "Cet article n’existe plus. Rechargez la liste des actualités.", fields };
    }
    if (isUniqueConstraintError(error)) {
      return { error: "Un autre article utilise déjà cette adresse. Choisissez-en une autre.", fields };
    }
    const errorType = error instanceof Error ? error.name : "Unknown error";
    console.error(`News post save failed (${errorType})`);
    return {
      error: "Le service est momentanément indisponible. Réessayez dans quelques instants.",
      fields,
    };
  }

  updateTag(NEWS_TAG);
  revalidatePath("/admin/actualites");
  redirect(`/admin/actualites?article=${id ? "modifie" : "cree"}`);
}
