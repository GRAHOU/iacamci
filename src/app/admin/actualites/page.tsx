import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import AdminTabs from "@/components/admin-tabs";
import AppShell from "@/components/app-shell";
import { requireAdmin } from "@/lib/admin";
import { formatDate } from "@/lib/membership";
import { getNewsPostsForAdmin, newsStatusLabels } from "@/lib/news";
import { privatePageRobots } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Actualités — Administration",
  robots: privatePageRobots,
};

const savedMessages: Record<string, string> = {
  cree: "L’article a été créé.",
  modifie: "Les modifications ont été enregistrées.",
};

export default function AdminNewsPage(props: PageProps<"/admin/actualites">) {
  return (
    <AppShell backHref="/espace" backLabel="Mon espace" width="wide">
      <section className="admin-panel" aria-labelledby="admin-news-title">
        <p className="eyebrow">Administration</p>
        <h1 id="admin-news-title">Actualités</h1>
        <AdminTabs current="actualites" />
        <Suspense fallback={<p className="access-description">Chargement des articles…</p>}>
          <NewsList searchParams={props.searchParams} />
        </Suspense>
      </section>
    </AppShell>
  );
}

async function NewsList({
  searchParams,
}: {
  searchParams: PageProps<"/admin/actualites">["searchParams"];
}) {
  await requireAdmin();

  const [{ article }, posts] = await Promise.all([searchParams, getNewsPostsForAdmin()]);
  const savedMessage = typeof article === "string" ? savedMessages[article] : undefined;

  return (
    <>
      {savedMessage && (
        <p className="auth-success" role="status">
          {savedMessage}
        </p>
      )}

      <div className="admin-toolbar">
        <p className="access-next">
          Les articles publiés apparaissent sur la page Actualités et les trois derniers sur
          l’accueil.
        </p>
        <Link className="button button-primary button-small" href="/admin/actualites/nouvelle">
          Nouvel article
        </Link>
      </div>

      {posts.length === 0 ? (
        <p className="access-next">Aucun article pour le moment. Écrivez le premier !</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col">Article</th>
                <th scope="col">Publication</th>
                <th scope="col">Statut</th>
                <th scope="col">
                  <span className="visually-hidden">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post.id}>
                  <td>
                    <Link href={`/admin/actualites/${post.id}`}>
                      <b>{post.title}</b>
                    </Link>
                    <small>/actualites/{post.slug}</small>
                  </td>
                  <td>
                    {post.publishedAt ? formatDate(post.publishedAt) : "Jamais publié"}
                    <small>
                      Modifié le {formatDate(post.updatedAt)}
                      {post.author && ` · ${post.author.name}`}
                    </small>
                  </td>
                  <td>
                    <span className={`status-badge news-${post.status.toLowerCase()}`}>
                      {newsStatusLabels[post.status]}
                    </span>
                  </td>
                  <td>
                    <div className="table-actions">
                      <Link
                        aria-label={`Modifier l’article ${post.title}`}
                        className="button button-ghost button-small"
                        href={`/admin/actualites/${post.id}`}
                      >
                        Modifier
                      </Link>
                      {post.status === "PUBLISHED" && (
                        <Link
                          aria-label={`Voir l’article ${post.title} sur le site`}
                          className="button button-ghost button-small"
                          href={`/actualites/${post.slug}`}
                        >
                          Voir
                        </Link>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
