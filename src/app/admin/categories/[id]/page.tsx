import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import AppShell from "@/components/app-shell";
import CategoryForm from "@/components/category-form";
import { requireAdmin } from "@/lib/admin";
import { CATEGORY_LIMITS, getCategoryForAdmin } from "@/lib/categories";
import { formatDate } from "@/lib/membership";
import { privatePageRobots } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Modifier une catégorie — Administration",
  robots: privatePageRobots,
};

type Props = PageProps<"/admin/categories/[id]">;

export default function EditCategoryPage(props: Props) {
  return (
    <AppShell backHref="/admin/categories" backLabel="Toutes les catégories" width="wide">
      <Suspense
        fallback={
          <section className="admin-panel">
            <p className="access-description">Chargement de la catégorie…</p>
          </section>
        }
      >
        <EditCategory params={props.params} />
      </Suspense>
    </AppShell>
  );
}

async function EditCategory({ params }: Pick<Props, "params">) {
  await requireAdmin();
  const { id } = await params;
  const category = await getCategoryForAdmin(id);
  if (!category) {
    notFound();
  }

  const { applications, memberships } = category._count;

  return (
    <section className="admin-panel admin-detail" aria-labelledby="edit-category-title">
      <p className="eyebrow">Administration · Catégorie</p>
      <h1 id="edit-category-title">{category.name}</h1>
      <p className="access-description">
        {applications} demande{applications > 1 ? "s" : ""} et {memberships} adhésion
        {memberships > 1 ? "s" : ""} dans cette catégorie. Créée le {formatDate(category.createdAt)}
        , modifiée le {formatDate(category.updatedAt)}. Un nouveau tarif ou une nouvelle durée
        s’applique seulement aux demandes acceptées après la modification.
      </p>
      <CategoryForm
        category={{
          id: category.id,
          name: category.name,
          slug: category.slug,
          description: category.description ?? "",
          feeXof: String(category.feeXof),
          durationMonths: String(category.durationMonths),
          isActive: category.isActive,
        }}
        limits={CATEGORY_LIMITS}
      />
    </section>
  );
}
