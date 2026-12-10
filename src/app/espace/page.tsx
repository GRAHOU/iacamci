import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { logout } from "@/app/actions/auth";
import { isAdmin } from "@/lib/admin";
import { getCurrentUser } from "@/lib/auth";
import {
  applicationStatusDetails,
  applicationStatusLabels,
  formatDate,
  formatXof,
  getUserApplications,
  membershipStatusLabels,
} from "@/lib/membership";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Mon espace — IA CAMP CI",
};

type EspacePageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function EspacePage({ searchParams }: EspacePageProps) {
  return (
    <Suspense
      fallback={
        <main className="access-page">
          <section className="access-card">
            <p className="access-description">Chargement de votre espace…</p>
          </section>
        </main>
      }
    >
      <SessionContent searchParams={searchParams} />
    </Suspense>
  );
}

async function SessionContent({ searchParams }: EspacePageProps) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/connexion");
  }

  const [{ demande }, applications, userIsAdmin] = await Promise.all([
    searchParams,
    getUserApplications(user.id),
    isAdmin(user.id),
  ]);
  const justSubmitted = demande === "envoyee";
  const [latest, ...previous] = applications;
  const canApply =
    !latest ||
    latest.status === "REJECTED" ||
    (latest.status === "ACCEPTED" && latest.membership?.status === "EXPIRED");

  return (
    <main className="access-page">
      <Link className="brand access-brand" href="/" aria-label="IA CAMP CI, accueil">
        <span>IA CAMP</span> <b>CI</b>
      </Link>
      <section className="access-card access-card-wide" aria-labelledby="space-title">
        <p className="eyebrow">Votre espace IA CAMP CI</p>
        <h1 id="space-title">Bienvenue, {user.name}</h1>
        <p className="access-description">
          Vous êtes connecté avec l’adresse {user.email}.
        </p>

        {justSubmitted && (
          <p className="auth-success" role="status">
            Votre demande d’adhésion a bien été envoyée.
          </p>
        )}

        <section className="space-panel" aria-labelledby="membership-heading">
          <h2 id="membership-heading">Mon adhésion</h2>
          {latest ? (
            <article className="application-card">
              <div className="application-head">
                <b>{latest.category.name}</b>
                <span className={`status-badge status-${latest.status.toLowerCase()}`}>
                  {applicationStatusLabels[latest.status]}
                </span>
              </div>
              <p>{applicationStatusDetails[latest.status]}</p>
              {latest.reviewNote && (
                <p className="application-note">
                  <b>Message de l’équipe :</b> {latest.reviewNote}
                </p>
              )}
              {latest.membership && (
                <p className="application-meta">
                  Adhésion : {membershipStatusLabels[latest.membership.status]} ·
                  Cotisation : {formatXof(latest.membership.feeXof)}
                  {latest.membership.endsAt &&
                    ` · Valable jusqu’au ${formatDate(latest.membership.endsAt)}`}
                </p>
              )}
              <p className="application-meta">
                Envoyée le {formatDate(latest.submittedAt)}
              </p>
            </article>
          ) : (
            <p className="access-next">
              Vous n’avez pas encore demandé à devenir membre d’IA CAMP CI.
            </p>
          )}
          {canApply && (
            <Link className="button button-secondary access-home" href="/espace/adhesion">
              {latest ? "Faire une nouvelle demande" : "Demander mon adhésion"}
            </Link>
          )}
          {previous.length > 0 && (
            <details className="application-history">
              <summary>Demandes précédentes</summary>
              <ul>
                {previous.map((application) => (
                  <li key={application.id}>
                    {application.category.name} · {applicationStatusLabels[application.status]} ·{" "}
                    {formatDate(application.submittedAt)}
                  </li>
                ))}
              </ul>
            </details>
          )}
        </section>

        {userIsAdmin && (
          <Link className="button button-secondary access-home admin-link" href="/admin">
            Administration : demandes d’adhésion
          </Link>
        )}

        <form action={logout}>
          <button className="button button-primary access-home" type="submit">
            Se déconnecter
          </button>
        </form>
      </section>
      <p className="access-footnote">IA CAMP CI · Yamoussoukro, Côte d’Ivoire</p>
    </main>
  );
}
