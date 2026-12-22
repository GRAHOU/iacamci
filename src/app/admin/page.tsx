import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import AdminTabs from "@/components/admin-tabs";
import AppShell from "@/components/app-shell";
import { requireAdmin } from "@/lib/admin";
import { describeAuditAction, getDashboardData } from "@/lib/dashboard";
import { applicationStatusLabels, formatDate } from "@/lib/membership";
import { opportunityInterestLabels } from "@/lib/opportunities";
import { privatePageRobots } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Tableau de bord — Administration",
  robots: privatePageRobots,
};

export default function AdminDashboardPage() {
  return (
    <AppShell backHref="/espace" backLabel="Mon espace" width="wide">
      <section className="admin-panel" aria-labelledby="dashboard-title">
        <p className="eyebrow">Administration</p>
        <h1 id="dashboard-title">Tableau de bord</h1>
        <AdminTabs current="tableau" />
        <Suspense fallback={<p className="access-description">Chargement des chiffres…</p>}>
          <Dashboard />
        </Suspense>
      </section>
    </AppShell>
  );
}

async function Dashboard() {
  await requireAdmin();
  const { stats, applicationsToReview, latestOpportunities, recentActivity } =
    await getDashboardData();

  const cards = [
    {
      accent: "orange",
      label: "Adhésions à traiter",
      value: stats.pendingApplications,
      hint: "Envoyées ou en cours d’examen",
      href: "/admin/adhesions?statut=SUBMITTED",
      urgent: stats.pendingApplications > 0,
    },
    {
      accent: "cyan",
      label: "Demandes d’entreprises",
      value: stats.newOpportunities,
      hint: "Nouvelles, pas encore contactées",
      href: "/admin/opportunites?statut=NEW",
      urgent: stats.newOpportunities > 0,
    },
    {
      accent: "blue",
      label: "Messages de contact",
      value: stats.newContactMessages,
      hint: "Nouveaux, sans réponse",
      href: "/admin/messages?statut=NEW",
      urgent: stats.newContactMessages > 0,
    },
    {
      accent: "green",
      label: "Membres actifs",
      value: stats.activeMembers,
      hint: `${stats.pendingPayments} en attente de cotisation`,
      href: "/admin/membres?statut=ACTIVE",
      urgent: false,
    },
    {
      accent: "yellow",
      label: "Sessions à venir",
      value: stats.upcomingSessions,
      hint: `${stats.upcomingRegistrations} inscription${stats.upcomingRegistrations > 1 ? "s" : ""}`,
      href: "/admin/formations",
      urgent: false,
    },
    {
      accent: "violet",
      label: "Comptes créés",
      value: stats.accounts,
      hint: `+${stats.newAccounts} ces 7 derniers jours`,
      href: null,
      urgent: false,
    },
  ] as const;

  return (
    <>
      <div className="stat-grid">
        {cards.map((card, index) => {
          const content = (
            <>
              <span className="stat-label">
                {card.urgent && <span className="pulse-dot stat-alert" aria-hidden="true" />}
                {card.label}
              </span>
              <strong className="stat-value">{card.value}</strong>
              <small>{card.hint}</small>
            </>
          );
          const style = { "--delay": `${index * 70}ms` } as CSSProperties;
          return card.href ? (
            <Link className={`stat-card accent-${card.accent}`} href={card.href} key={card.label} style={style}>
              {content}
              <span className="hub-arrow" aria-hidden="true">→</span>
            </Link>
          ) : (
            <div className={`stat-card accent-${card.accent}`} key={card.label} style={style}>
              {content}
            </div>
          );
        })}
      </div>

      <div className="dashboard-columns">
        <section className="dashboard-block" aria-labelledby="to-review-title">
          <div className="dashboard-block-head">
            <h2 id="to-review-title">Adhésions à traiter</h2>
            <Link className="text-link" href="/admin/adhesions">
              Tout voir <span aria-hidden="true">→</span>
            </Link>
          </div>
          {applicationsToReview.length === 0 ? (
            <p className="dashboard-empty">Aucune demande en attente. Tout est à jour.</p>
          ) : (
            <ul className="dashboard-list">
              {applicationsToReview.map((application) => (
                <li key={application.id}>
                  <Link href={`/admin/demandes/${application.id}`}>
                    <span>
                      <b>{application.user.name}</b>
                      <small>
                        {application.category.name} · envoyée le {formatDate(application.submittedAt)}
                      </small>
                    </span>
                    <span className={`status-badge status-${application.status.toLowerCase()}`}>
                      {applicationStatusLabels[application.status]}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="dashboard-block" aria-labelledby="opportunities-title">
          <div className="dashboard-block-head">
            <h2 id="opportunities-title">Nouvelles demandes d’entreprises</h2>
            <Link className="text-link" href="/admin/opportunites">
              Tout voir <span aria-hidden="true">→</span>
            </Link>
          </div>
          {latestOpportunities.length === 0 ? (
            <p className="dashboard-empty">Aucune nouvelle demande pour le moment.</p>
          ) : (
            <ul className="dashboard-list">
              {latestOpportunities.map((request) => (
                <li key={request.id}>
                  <Link href="/admin/opportunites?statut=NEW">
                    <span>
                      <b>{request.organization}</b>
                      <small>
                        {opportunityInterestLabels[request.interest]} · reçue le {formatDate(request.createdAt)}
                      </small>
                    </span>
                    <span className="status-badge opportunity-new">Nouvelle</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="dashboard-block" aria-labelledby="activity-title">
        <div className="dashboard-block-head">
          <h2 id="activity-title">Activité récente</h2>
        </div>
        {recentActivity.length === 0 ? (
          <p className="dashboard-empty">Aucune activité enregistrée pour le moment.</p>
        ) : (
          <ol className="activity-list">
            {recentActivity.map((entry) => (
              <li key={entry.id}>
                <span className="activity-dot" aria-hidden="true" />
                <span>
                  <b>{entry.actor?.name ??
                    (entry.action === "user.deleted"
                      ? "Un membre"
                      : entry.action.startsWith("user_role.")
                        ? "Un administrateur"
                        : "Un visiteur")}</b> {describeAuditAction(entry.action)}
                </span>
                <time dateTime={entry.createdAt.toISOString()}>{formatDate(entry.createdAt)}</time>
              </li>
            ))}
          </ol>
        )}
      </section>
    </>
  );
}
