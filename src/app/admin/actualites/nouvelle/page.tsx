import type { Metadata } from "next";
import { Suspense } from "react";
import AppShell from "@/components/app-shell";
import NewsForm from "@/components/news-form";
import { requireAdmin } from "@/lib/admin";
import { NEWS_LIMITS, NEWS_PHOTOS } from "@/lib/news";
import { privatePageRobots } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Nouvel article — Administration",
  robots: privatePageRobots,
};

export default function NewNewsPostPage() {
  return (
    <AppShell backHref="/admin/actualites" backLabel="Toutes les actualités" width="wide">
      <section className="admin-panel admin-detail" aria-labelledby="new-post-title">
        <p className="eyebrow">Administration</p>
        <h1 id="new-post-title">Nouvel article</h1>
        <Suspense fallback={<p className="access-description">Chargement…</p>}>
          <NewNewsPost />
        </Suspense>
      </section>
    </AppShell>
  );
}

async function NewNewsPost() {
  await requireAdmin();
  return <NewsForm limits={NEWS_LIMITS} photos={NEWS_PHOTOS} />;
}
