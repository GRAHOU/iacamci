import type { Metadata } from "next";
import { privatePageRobots } from "@/lib/seo";
import Link from "next/link";
import { Suspense } from "react";
import { logout } from "@/app/actions/auth";
import AppShell from "@/components/app-shell";
import { VerifyEmailNotice } from "@/components/email-verification-forms";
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
  title: "Mon espace",
  robots: privatePageRobots,
};

type EspacePageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function EspacePage({ searchParams }: EspacePageProps) {
  return (
    <AppShell width="medium">
      <Suspense
        fallback={
          <section className="access-card">
            <p className="access-description">Chargement de votre espace…</p>
          </section>
        }
      >
        <SessionContent searchParams={searchParams} />
      </Suspense>
    </AppShell>
  );
}

async function SessionContent({ searchParams }: EspacePageProps) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/connexion");
  }

  const [{ demande, motdepasse, email }, applications, userIsAdmin] = await Promise.all([
    searchParams,
    getUserApplications(user.id),
    isAdmin(user.id),
  ]);
  const justSubmitted = demande === "envoyee";
  const notice =
    motdepasse === "reinitialise"
      ? "Votre mot de passe a été réinitialisé. Vos autres appareils ont été déconnectés."
      : email === "confirme"
        ? "Votre adresse e-mail est confirmée. Merci !"
        : null;
  const [latest, ...previous] = applications;
  const canApply =
    !latest ||
    latest.status === "REJECTED" ||
    (latest.status === "ACCEPTED" && latest.membership?.status === "EXPIRED");

  return (
    <section className="access-card" aria-labelledby="space-title">
      <p className="eyebrow">Votre espace IA CAMP CI</p>
      <h1 id="space-title">Bienvenue, {user.name}</h1>
      <p className="access-description">
        Vous êtes connecté avec l’adresse {user.email}.
      </p>

      {notice && (
        <p className="auth-success" role="status">
          {notice}
        </p>
      )}

      {!user.emailVerified && <VerifyEmailNotice email={user.email} />}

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
        {latest?.membership?.status === "ACTIVE" &&
          (!latest.membership.endsAt || latest.membership.endsAt > new Date()) && (
            <Link className="button button-primary access-home" href="/espace/carte">
              Voir ma carte de membre
            </Link>
          )}
        {canApply && (
          <Link className="button button-primary access-home" href="/espace/adhesion">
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

      <div className="space-actions">
        <Link className="button button-ghost access-home" href="/espace/formations">
          Mes formations
        </Link>
        <Link className="button button-ghost access-home" href="/espace/compte">
          Mon compte
        </Link>
        {userIsAdmin && (
          <Link className="button button-ghost access-home" href="/admin">
            Administration
          </Link>
        )}
        <form action={logout}>
          <button className="button button-ghost access-home" type="submit">
            Se déconnecter
          </button>
        </form>
      </div>
    </section>
  );
}
