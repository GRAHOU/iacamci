import type { Metadata } from "next";
import { Suspense } from "react";
import AppShell from "@/components/app-shell";
import CategoryForm from "@/components/category-form";
import { requireAdmin } from "@/lib/admin";
import { CATEGORY_LIMITS } from "@/lib/categories";
import { privatePageRobots } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Nouvelle catégorie — Administration",
  robots: privatePageRobots,
};

export default function NewCategoryPage() {
  return (
    <AppShell backHref="/admin/categories" backLabel="Toutes les catégories" width="wide">
      <section className="admin-panel admin-detail" aria-labelledby="new-category-title">
        <p className="eyebrow">Administration</p>
        <h1 id="new-category-title">Nouvelle catégorie</h1>
        <Suspense fallback={<p className="access-description">Chargement…</p>}>
          <NewCategory />
        </Suspense>
      </section>
    </AppShell>
  );
}

async function NewCategory() {
  await requireAdmin();
  return <CategoryForm limits={CATEGORY_LIMITS} />;
}
