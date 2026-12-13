import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { setCategoryActive } from "@/app/actions/categories";
import AdminTabs from "@/components/admin-tabs";
import AppShell from "@/components/app-shell";
import { requireAdmin } from "@/lib/admin";
import { getCategoriesForAdmin } from "@/lib/categories";
import { formatXof } from "@/lib/membership";
import { privatePageRobots } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Catégories d’adhésion — Administration",
  robots: privatePageRobots,
};

const savedMessages: Record<string, string> = {
  creee: "La catégorie a été créée.",
  modifiee: "Les modifications ont été enregistrées.",
};

export default function AdminCategoriesPage(props: PageProps<"/admin/categories">) {
  return (
    <AppShell backHref="/espace" backLabel="Mon espace" width="wide">
      <section className="admin-panel" aria-labelledby="admin-categories-title">
        <p className="eyebrow">Administration</p>
        <h1 id="admin-categories-title">Catégories d’adhésion</h1>
        <AdminTabs current="categories" />
        <Suspense fallback={<p className="access-description">Chargement des catégories…</p>}>
          <CategoryList searchParams={props.searchParams} />
        </Suspense>
      </section>
    </AppShell>
  );
}

async function CategoryList({
  searchParams,
}: {
  searchParams: PageProps<"/admin/categories">["searchParams"];
}) {
  await requireAdmin();

  const [{ categorie }, categories] = await Promise.all([searchParams, getCategoriesForAdmin()]);
  const savedMessage = typeof categorie === "string" ? savedMessages[categorie] : undefined;
  const hasActive = categories.some((category) => category.isActive);

  return (
    <>
      {savedMessage && (
        <p className="auth-success" role="status">
          {savedMessage}
        </p>
      )}

      <div className="admin-toolbar">
        <p className="access-next">
          Les catégories ouvertes sont proposées dans le formulaire d’adhésion. Modifier un tarif ne
          change pas les adhésions déjà acceptées.
        </p>
        <Link className="button button-primary button-small" href="/admin/categories/nouvelle">
          Nouvelle catégorie
        </Link>
      </div>

      {!hasActive && (
        <div className="access-notice admin-notice" role="note">
          <span aria-hidden="true">!</span>
          <p>
            Aucune catégorie n’est ouverte : les adhésions sont fermées sur le site tant que vous
            n’en ouvrez pas au moins une.
          </p>
        </div>
      )}

      {categories.length === 0 ? (
        <p className="access-next">Aucune catégorie pour le moment.</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col">Catégorie</th>
                <th scope="col">Cotisation</th>
                <th scope="col">Durée</th>
                <th scope="col">Demandes</th>
                <th scope="col">Statut</th>
                <th scope="col">
                  <span className="visually-hidden">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {categories.map((category) => (
                <tr key={category.id}>
                  <td>
                    <Link href={`/admin/categories/${category.id}`}>
                      <b>{category.name}</b>
                    </Link>
                    <small>{category.slug}</small>
                  </td>
                  <td>{formatXof(category.feeXof)}</td>
                  <td>{category.durationMonths} mois</td>
                  <td>
                    {category._count.applications}
                    <small>
                      {category._count.memberships} adhésion
                      {category._count.memberships > 1 ? "s" : ""}
                    </small>
                  </td>
                  <td>
                    <span
                      className={`status-badge ${category.isActive ? "status-accepted" : ""}`}
                    >
                      {category.isActive ? "Ouverte" : "Fermée"}
                    </span>
                  </td>
                  <td>
                    <div className="table-actions">
                      <Link
                        aria-label={`Modifier la catégorie ${category.name}`}
                        className="button button-ghost button-small"
                        href={`/admin/categories/${category.id}`}
                      >
                        Modifier
                      </Link>
                      <form action={setCategoryActive}>
                        <input name="id" type="hidden" value={category.id} />
                        <button
                          aria-label={`${category.isActive ? "Fermer" : "Ouvrir"} la catégorie ${category.name}`}
                          className="button button-ghost button-small"
                          name="active"
                          type="submit"
                          value={category.isActive ? "false" : "true"}
                        >
                          {category.isActive ? "Fermer" : "Ouvrir"}
                        </button>
                      </form>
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
