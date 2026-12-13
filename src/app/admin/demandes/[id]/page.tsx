import type { Metadata } from "next";
import { privatePageRobots } from "@/lib/seo";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import AppShell from "@/components/app-shell";
import ReviewForm from "@/components/review-form";
import { requireAdmin } from "@/lib/admin";
import {
  applicationStatusLabels,
  availableDecisions,
  formatDate,
  formatXof,
  getApplicationForAdmin,
  membershipStatusLabels,
  REVIEW_NOTE_MAX,
  type ReviewDecision,
} from "@/lib/membership";

export const metadata: Metadata = {
  title: "Demande d’adhésion — Administration",
  robots: privatePageRobots,
};

const decisionLabels: Record<ReviewDecision, string> = {
  ACCEPTED: "Accepter",
  REJECTED: "Refuser",
  ON_HOLD: "Mettre en attente",
  UNDER_REVIEW: "Passer en examen",
};

const accountCategoryLabels: Record<string, string> = {
  STUDENT: "Étudiant",
  PROFESSIONAL: "Professionnel",
  TRAINER: "Formateur",
  COMPANY: "Entreprise",
  INSTITUTION: "Institution",
  PARTNER: "Partenaire",
  VOLUNTEER: "Bénévole",
  OTHER: "Autre",
};

type Props = PageProps<"/admin/demandes/[id]">;

export default function ApplicationDetailPage(props: Props) {
  return (
    <AppShell backHref="/admin/adhesions" backLabel="Toutes les demandes" width="wide">
      <Suspense
        fallback={
          <section className="admin-panel">
            <p className="access-description">Chargement de la demande…</p>
          </section>
        }
      >
        <ApplicationDetail params={props.params} searchParams={props.searchParams} />
      </Suspense>
    </AppShell>
  );
}

async function ApplicationDetail({ params, searchParams }: Props) {
  const admin = await requireAdmin();
  const [{ id }, { decision }] = await Promise.all([params, searchParams]);

  const application = await getApplicationForAdmin(id);
  if (!application) {
    notFound();
  }

  const isOwnApplication = application.userId === admin.id;
  const decisions = availableDecisions(application.status).map((value) => ({
    value,
    label: decisionLabels[value],
    primary: value === "ACCEPTED",
  }));

  return (
    <section className="admin-panel admin-detail" aria-labelledby="application-title">
      <p className="eyebrow">Demande d’adhésion</p>
      <div className="application-head">
        <h1 id="application-title">{application.user.name}</h1>
        <span className={`status-badge status-${application.status.toLowerCase()}`}>
          {applicationStatusLabels[application.status]}
        </span>
      </div>

      {decision === "enregistree" && (
        <p className="auth-success" role="status">
          Décision enregistrée.
        </p>
      )}

      <dl className="detail-list">
        <div>
          <dt>E-mail</dt>
          <dd>
            <a href={`mailto:${application.user.email}`}>{application.user.email}</a>
            <br />
            {application.user.emailVerified
              ? `Confirmée le ${formatDate(application.user.emailVerified)}`
              : "Pas encore confirmée"}
          </dd>
        </div>
        {application.user.phone && <div><dt>Téléphone</dt><dd>{application.user.phone}</dd></div>}
        <div><dt>Profil</dt><dd>{accountCategoryLabels[application.user.category] ?? application.user.category}</dd></div>
        <div><dt>Compte créé le</dt><dd>{formatDate(application.user.createdAt)}</dd></div>
        <div>
          <dt>Catégorie demandée</dt>
          <dd>
            {application.category.name} · {formatXof(application.category.feeXof)} ·{" "}
            {application.category.durationMonths} mois
          </dd>
        </div>
        {application.organization && <div><dt>Organisation</dt><dd>{application.organization}</dd></div>}
        <div><dt>Envoyée le</dt><dd>{formatDate(application.submittedAt)}</dd></div>
        <div><dt>Consentement</dt><dd>Donné le {formatDate(application.privacyAcceptedAt)}</dd></div>
        {application.reviewedAt && (
          <div>
            <dt>Dernière décision</dt>
            <dd>
              {formatDate(application.reviewedAt)}
              {application.reviewedBy && ` par ${application.reviewedBy.name}`}
            </dd>
          </div>
        )}
        {application.membership && (
          <div>
            <dt>Adhésion</dt>
            <dd>
              {membershipStatusLabels[application.membership.status]} · Cotisation{" "}
              {formatXof(application.membership.feeXof)}
              {application.membership.endsAt &&
                ` · jusqu’au ${formatDate(application.membership.endsAt)}`}
            </dd>
          </div>
        )}
      </dl>

      <h2>Motivation</h2>
      <p className="motivation-text">{application.motivation}</p>

      {application.reviewNote && (
        <>
          <h2>Message envoyé au candidat</h2>
          <p className="motivation-text">{application.reviewNote}</p>
        </>
      )}

      <h2>Décision</h2>
      {isOwnApplication ? (
        <p className="access-next">
          Vous ne pouvez pas examiner votre propre demande. Un autre administrateur doit
          s’en charger.
        </p>
      ) : decisions.length === 0 ? (
        <p className="access-next">Cette demande a déjà été traitée.</p>
      ) : (
        <ReviewForm
          applicationId={application.id}
          decisions={decisions}
          noteMax={REVIEW_NOTE_MAX}
        />
      )}
    </section>
  );
}
