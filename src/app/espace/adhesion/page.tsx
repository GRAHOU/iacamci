import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import MembershipForm from "@/components/membership-form";
import { getCurrentUser } from "@/lib/auth";
import {
  applicationStatusLabels,
  findBlockingApplication,
  formatXof,
  getActiveMembershipCategories,
  MOTIVATION_MAX,
  MOTIVATION_MIN,
  ORGANIZATION_MAX,
} from "@/lib/membership";

export const metadata: Metadata = {
  title: "Demande d’adhésion — IA CAMP CI",
};

export default function AdhesionPage() {
  return (
    <main className="access-page">
      <Link className="brand access-brand" href="/" aria-label="IA CAMP CI, accueil">
        <span>IA CAMP</span> <b>CI</b>
      </Link>
      <section className="access-card access-card-wide" aria-labelledby="membership-title">
        <p className="eyebrow">Adhésion IA CAMP CI</p>
        <h1 id="membership-title">Demande d’adhésion</h1>
        <Suspense
          fallback={<p className="access-description">Chargement du formulaire…</p>}
        >
          <MembershipContent />
        </Suspense>
        <p className="auth-switch">
          <Link href="/espace">← Retour à mon espace</Link>
        </p>
      </section>
      <p className="access-footnote">IA CAMP CI · Yamoussoukro, Côte d’Ivoire</p>
    </main>
  );
}

async function MembershipContent() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/connexion");
  }

  const [blocking, categories] = await Promise.all([
    findBlockingApplication(user.id),
    getActiveMembershipCategories(),
  ]);

  if (blocking) {
    return (
      <div className="access-notice">
        <span aria-hidden="true">●</span>
        <p>
          Vous avez déjà une demande d’adhésion ({applicationStatusLabels[blocking.status].toLowerCase()}).
          Vous pouvez suivre son statut depuis votre espace.
        </p>
      </div>
    );
  }

  if (categories.length === 0) {
    return (
      <div className="access-notice">
        <span aria-hidden="true">●</span>
        <p>
          Les adhésions ne sont pas encore ouvertes. Les catégories et les tarifs
          seront publiés ici dès leur ouverture.
        </p>
      </div>
    );
  }

  return (
    <>
      <p className="access-description">
        Présentez-vous en quelques lignes. L’équipe IA CAMP CI examine chaque demande;
        le paiement de la cotisation éventuelle n’intervient qu’après acceptation.
      </p>
      <MembershipForm
        categories={categories.map((category) => ({
          id: category.id,
          name: category.name,
          description: category.description,
          feeLabel: formatXof(category.feeXof),
          durationMonths: category.durationMonths,
        }))}
        motivationMax={MOTIVATION_MAX}
        motivationMin={MOTIVATION_MIN}
        organizationMax={ORGANIZATION_MAX}
      />
    </>
  );
}
