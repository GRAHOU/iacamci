import type { Metadata } from "next";
import { privatePageRobots } from "@/lib/seo";
import Link from "next/link";
import { Suspense } from "react";
import { updateOpportunityStatus } from "@/app/actions/opportunities";
import AdminTabs from "@/components/admin-tabs";
import AppShell from "@/components/app-shell";
import { requireAdmin } from "@/lib/admin";
import { formatDate } from "@/lib/membership";
import {
  getOpportunityCounts,
  getOpportunityRequests,
  OPPORTUNITY_STATUSES,
  opportunityInterestLabels,
  opportunityStatusLabels,
  parseOpportunityStatusFilter,
} from "@/lib/opportunities";

export const metadata: Metadata = {
  title: "Opportunités — Administration",
  robots: privatePageRobots,
};

export default function AdminOpportunitiesPage(props: PageProps<"/admin/opportunites">) {
  return (
    <AppShell backHref="/espace" backLabel="Mon espace" width="wide">
      <section className="admin-panel" aria-labelledby="admin-opportunities-title">
        <p className="eyebrow">Administration</p>
        <h1 id="admin-opportunities-title">Demandes des entreprises</h1>
        <AdminTabs current="opportunites" />
        <Suspense fallback={<p className="access-description">Chargement des demandes…</p>}>
          <OpportunityList searchParams={props.searchParams} />
        </Suspense>
      </section>
    </AppShell>
  );
}

async function OpportunityList({
  searchParams,
}: {
  searchParams: PageProps<"/admin/opportunites">["searchParams"];
}) {
  await requireAdmin();

  const { statut } = await searchParams;
  const status = parseOpportunityStatusFilter(statut);
  const [counts, requests] = await Promise.all([
    getOpportunityCounts(),
    getOpportunityRequests(status),
  ]);
  const total = OPPORTUNITY_STATUSES.reduce((sum, key) => sum + (counts[key] ?? 0), 0);

  return (
    <>
      <nav className="admin-filters" aria-label="Filtrer par statut">
        <Link aria-current={status ? undefined : "page"} href="/admin/opportunites">
          Toutes <span>{total}</span>
        </Link>
        {OPPORTUNITY_STATUSES.map((key) => (
          <Link
            aria-current={status === key ? "page" : undefined}
            href={`/admin/opportunites?statut=${key}`}
            key={key}
          >
            {opportunityStatusLabels[key]} <span>{counts[key] ?? 0}</span>
          </Link>
        ))}
      </nav>

      {requests.length === 0 ? (
        <p className="access-next">Aucune demande pour ce filtre.</p>
      ) : (
        <div className="opportunity-requests">
          {requests.map((request) => (
            <article className="application-card" key={request.id}>
              <div className="application-head">
                <div>
                  <b>{request.organization}</b>
                  <p className="application-meta">
                    {opportunityInterestLabels[request.interest]} · reçue le{" "}
                    {formatDate(request.createdAt)}
                  </p>
                </div>
                <span className={`status-badge opportunity-${request.status.toLowerCase()}`}>
                  {opportunityStatusLabels[request.status]}
                </span>
              </div>
              <p>
                {request.contactName} ·{" "}
                <a className="text-link" href={`mailto:${request.email}`}>
                  {request.email}
                </a>
                {request.phone && <> · {request.phone}</>}
              </p>
              <p className="motivation-text">{request.message}</p>
              {request.handledAt && request.handledBy && (
                <p className="application-meta">
                  Mise à jour le {formatDate(request.handledAt)} par {request.handledBy.name}
                </p>
              )}
              <form action={updateOpportunityStatus} className="status-actions">
                <input name="id" type="hidden" value={request.id} />
                {OPPORTUNITY_STATUSES.filter((key) => key !== request.status).map((key) => (
                  <button
                    className="button button-ghost button-small"
                    key={key}
                    name="status"
                    type="submit"
                    value={key}
                  >
                    Marquer « {opportunityStatusLabels[key]} »
                  </button>
                ))}
              </form>
            </article>
          ))}
        </div>
      )}
      {requests.length === 100 && (
        <p className="auth-hint">Seules les 100 demandes les plus récentes sont affichées.</p>
      )}
    </>
  );
}
