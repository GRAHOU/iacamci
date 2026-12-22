import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import AdminTabs from "@/components/admin-tabs";
import AppShell from "@/components/app-shell";
import { requireAdmin } from "@/lib/admin";
import { privatePageRobots } from "@/lib/seo";
import {
  formatSessionDates,
  getTrack,
  getTrainingSessionsForAdmin,
  trainingStatusLabels,
} from "@/lib/training";

export const metadata: Metadata = {
  title: "Sessions de formation — Administration",
  robots: privatePageRobots,
};

const savedMessages: Record<string, string> = {
  creee: "La session a été créée.",
  modifiee: "Les modifications ont été enregistrées.",
};

export default function AdminTrainingPage(props: PageProps<"/admin/formations">) {
  return (
    <AppShell backHref="/espace" backLabel="Mon espace" width="wide">
      <section className="admin-panel" aria-labelledby="admin-training-title">
        <p className="eyebrow">Administration</p>
        <h1 id="admin-training-title">Sessions de formation</h1>
        <AdminTabs current="formations" />
        <Suspense fallback={<p className="access-description">Chargement des sessions…</p>}>
          <SessionList searchParams={props.searchParams} />
        </Suspense>
      </section>
    </AppShell>
  );
}

async function SessionList({
  searchParams,
}: {
  searchParams: PageProps<"/admin/formations">["searchParams"];
}) {
  await requireAdmin();

  const [{ session }, sessions] = await Promise.all([searchParams, getTrainingSessionsForAdmin()]);
  const savedMessage = typeof session === "string" ? savedMessages[session] : undefined;
  const now = new Date();

  return (
    <>
      {savedMessage && (
        <p className="auth-success" role="status">
          {savedMessage}
        </p>
      )}

      <div className="admin-toolbar">
        <p className="access-next">
          Les sessions publiées s’affichent sur la page Formations et les membres connectés peuvent
          s’y inscrire depuis leur espace.
        </p>
        <Link className="button button-primary button-small" href="/admin/formations/nouvelle">
          Nouvelle session
        </Link>
      </div>

      {sessions.length === 0 ? (
        <p className="access-next">
          Aucune session pour le moment. Créez la première pour l’annoncer sur le site.
        </p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col">Session</th>
                <th scope="col">Dates</th>
                <th scope="col">Inscrits</th>
                <th scope="col">Statut</th>
                <th scope="col">
                  <span className="visually-hidden">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((item) => {
                const finished = item.endsAt < now;
                const registered = item._count.registrations;
                return (
                  <tr id={`session-${item.id}`} key={item.id}>
                    <td>
                      <Link href={`/admin/formations/${item.id}`}>
                        <b>{item.title}</b>
                      </Link>
                      <small>
                        {getTrack(item.track).title} · {item.location}
                      </small>
                    </td>
                    <td>
                      {formatSessionDates(item.startsAt, item.endsAt)}
                      {finished && <small>Terminée</small>}
                    </td>
                    <td>
                      {registered}
                      <small>
                        {item.capacity === null
                          ? "Places illimitées"
                          : `sur ${item.capacity} place${item.capacity > 1 ? "s" : ""}`}
                      </small>
                    </td>
                    <td>
                      <span className={`status-badge training-${item.status.toLowerCase()}`}>
                        {trainingStatusLabels[item.status]}
                      </span>
                    </td>
                    <td>
                      <div className="table-actions">
                        <Link
                          aria-label={`Modifier la session ${item.title}`}
                          className="button button-ghost button-small"
                          href={`/admin/formations/${item.id}`}
                        >
                          Modifier
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {sessions.length === 100 && (
        <p className="auth-hint">Seules les 100 sessions les plus récentes sont affichées.</p>
      )}
    </>
  );
}
