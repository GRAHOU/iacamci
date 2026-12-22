import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import AppShell from "@/components/app-shell";
import NewsForm from "@/components/news-form";
import { requireAdmin } from "@/lib/admin";
import { formatDate } from "@/lib/membership";
import { getNewsPostForAdmin, NEWS_LIMITS, NEWS_PHOTOS } from "@/lib/news";
import { privatePageRobots } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Modifier un article — Administration",
  robots: privatePageRobots,
};

type Props = PageProps<"/admin/actualites/[id]">;

export default function EditNewsPostPage(props: Props) {
  return (
    <AppShell backHref="/admin/actualites" backLabel="Toutes les actualités" width="wide">
      <Suspense
        fallback={
          <section className="admin-panel">
            <p className="access-description">Chargement de l’article…</p>
          </section>
        }
      >
        <EditNewsPost params={props.params} />
      </Suspense>
    </AppShell>
  );
}

async function EditNewsPost({ params }: Pick<Props, "params">) {
  await requireAdmin();
  const { id } = await params;
  const post = await getNewsPostForAdmin(id);
  if (!post) {
    notFound();
  }

  return (
    <section className="admin-panel admin-detail" aria-labelledby="edit-post-title">
      <p className="eyebrow">Administration · Actualité</p>
      <h1 id="edit-post-title">{post.title}</h1>
      <p className="access-description">
        {post.publishedAt ? `Publié le ${formatDate(post.publishedAt)}` : "Jamais publié"} ·
        Créé le {formatDate(post.createdAt)}
        {post.author && ` par ${post.author.name}`}, modifié le {formatDate(post.updatedAt)}.{" "}
        {post.status === "PUBLISHED" && (
          <Link className="text-link" href={`/actualites/${post.slug}`}>
            Voir sur le site <span aria-hidden="true">→</span>
          </Link>
        )}
      </p>
      <NewsForm
        limits={NEWS_LIMITS}
        photos={NEWS_PHOTOS}
        post={{
          id: post.id,
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt,
          body: post.body,
          photo: post.photo ?? "",
          status: post.status,
        }}
      />
    </section>
  );
}
