import type { Metadata } from "next";
import { privatePageRobots } from "@/lib/seo";
import Link from "next/link";
import { Suspense } from "react";
import AdminTabs from "@/components/admin-tabs";
import AppShell from "@/components/app-shell";
import { requireAdmin } from "@/lib/admin";
import {
  ADMIN_STATUS_FILTERS,
  applicationStatusLabels,
  formatDate,
  getApplicationCounts,
  getApplicationsForAdmin,
  parseStatusFilter,
} from "@/lib/membership";

export const metadata: Metadata = {
  title: "Adhésions — Administration",
  robots: privatePageRobots,
};

export default function AdminApplicationsPage(props: PageProps<"/admin/adhesions">) {
  return (
    <AppShell backHref="/espace" backLabel="Mon espace" width="wide">
      <section className="admin-panel" aria-labelledby="admin-title">
        <p className="eyebrow">Administration</p>
        <h1 id="admin-title">Demandes d’adhésion</h1>
        <AdminTabs current="adhesions" />
        <Suspense fallback={<p className="access-description">Chargement des demandes…</p>}>
          <ApplicationsList searchParams={props.searchParams} />
        </Suspense>
      </section>
    </AppShell>
  );
}

async function ApplicationsList({
  searchParams,
}: {
  searchParams: PageProps<"/admin/adhesions">["searchParams"];
}) {
  await requireAdmin();

  const { statut } = await searchParams;
  const status = parseStatusFilter(statut);
  const [counts, applications] = await Promise.all([
    getApplicationCounts(),
    getApplicationsForAdmin(status),
  ]);
  const total = ADMIN_STATUS_FILTERS.reduce((sum, key) => sum + (counts[key] ?? 0), 0);

  return (
    <>
      <div className="admin-filter-row">
        <nav className="admin-filters" aria-label="Filtrer par statut">
          <Link aria-current={status ? undefined : "page"} href="/admin/adhesions">
            Toutes <span>{total}</span>
          </Link>
          {ADMIN_STATUS_FILTERS.map((key) => (
            <Link
              aria-current={status === key ? "page" : undefined}
              href={`/admin/adhesions?statut=${key}`}
              key={key}
            >
              {applicationStatusLabels[key]} <span>{counts[key] ?? 0}</span>
            </Link>
          ))}
        </nav>
        {applications.length > 0 && (
          <a
            className="button button-ghost button-small"
            download
            href={status ? `/admin/export/adhesions?statut=${status}` : "/admin/export/adhesions"}
          >
            Exporter en CSV
          </a>
        )}
      </div>

      {applications.length === 0 ? (
        <p className="access-next">Aucune demande pour ce filtre.</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col">Candidat</th>
                <th scope="col">Catégorie</th>
                <th scope="col">Envoyée le</th>
                <th scope="col">Statut</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((application) => (
                <tr key={application.id}>
                  <td>
                    <Link href={`/admin/demandes/${application.id}`}>
                      <b>{application.user.name}</b>
                    </Link>
                    <small>{application.user.email}</small>
                  </td>
                  <td>{application.category.name}</td>
                  <td>{formatDate(application.submittedAt)}</td>
                  <td>
                    <span
                      className={`status-badge status-${application.status.toLowerCase()}`}
                    >
                      {applicationStatusLabels[application.status]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {applications.length === 100 && (
        <p className="auth-hint">Seules les 100 demandes les plus pertinentes sont affichées.</p>
      )}
    </>
  );
}
