import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import AppShell from "@/components/app-shell";
import PrintButton from "@/components/print-button";
import { getCurrentUser } from "@/lib/auth";
import { formatDate, getActiveMembershipCard, membershipNumber } from "@/lib/membership";
import { privatePageRobots } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Ma carte de membre",
  robots: privatePageRobots,
};

export default function MemberCardPage() {
  return (
    <AppShell backHref="/espace" backLabel="Mon espace" width="medium">
      <Suspense
        fallback={
          <section className="access-card">
            <p className="access-description">Chargement de votre carte…</p>
          </section>
        }
      >
        <CardContent />
      </Suspense>
    </AppShell>
  );
}

async function CardContent() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/connexion");
  }
  const membership = await getActiveMembershipCard(user.id);

  if (!membership) {
    return (
      <section className="access-card" aria-labelledby="card-title">
        <p className="eyebrow">Votre espace IA CAMP CI</p>
        <h1 id="card-title">Ma carte de membre</h1>
        <p className="access-description">
          La carte de membre est disponible dès que votre adhésion est active. Vous pouvez suivre
          votre demande depuis votre espace.
        </p>
        <Link className="button button-primary access-home" href="/espace">
          Voir mon adhésion
        </Link>
      </section>
    );
  }

  const number = membershipNumber(membership);

  return (
    <section className="access-card member-card-page" aria-labelledby="card-title">
      <div className="member-card-intro">
        <p className="eyebrow">Votre espace IA CAMP CI</p>
        <h1 id="card-title">Ma carte de membre</h1>
        <p className="access-description">
          Présentez cette carte lors des ateliers et événements IA CAMP CI. Vous pouvez
          l’imprimer ou l’enregistrer en PDF.
        </p>
      </div>

      <article className="member-card" aria-label={`Carte de membre de ${membership.user.name}`}>
        <div className="member-card-top">
          <span className="member-card-brand">
            <Image alt="" height={220} src="/ia-camp-ci-symbol.png" width={280} />
            <span>
              IA <span className="brand-gradient">CAMP</span> CI
            </span>
          </span>
          <span className="member-card-kind">Carte de membre</span>
        </div>
        <p className="member-card-name">{membership.user.name}</p>
        <p className="member-card-category">{membership.category.name}</p>
        <dl className="member-card-details">
          <div>
            <dt>N° de membre</dt>
            <dd>{number}</dd>
          </div>
          <div>
            <dt>Membre depuis</dt>
            <dd>{formatDate(membership.startsAt ?? membership.createdAt)}</dd>
          </div>
          <div>
            <dt>Valable jusqu’au</dt>
            <dd>{membership.endsAt ? formatDate(membership.endsAt) : "Sans limite"}</dd>
          </div>
        </dl>
        <p className="member-card-foot">Apprendre · Créer · Innover · Ensemble</p>
      </article>

      <div className="space-actions member-card-actions">
        <PrintButton label="Imprimer ma carte" />
      </div>
    </section>
  );
}
