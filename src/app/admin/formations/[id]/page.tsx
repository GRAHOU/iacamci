import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import AppShell from "@/components/app-shell";
import TrainingSessionForm from "@/components/training-session-form";
import { requireAdmin } from "@/lib/admin";
import { formatDate } from "@/lib/membership";
import { privatePageRobots } from "@/lib/seo";
import {
  describePlaces,
  formatSessionDates,
  getTrainingSessionForAdmin,
  toDateTimeLocal,
  TRAINING_LIMITS,
  trainingFormOptions,
} from "@/lib/training";

export const metadata: Metadata = {
  title: "Modifier une session — Administration",
  robots: privatePageRobots,
};

type Props = PageProps<"/admin/formations/[id]">;

export default function EditTrainingSessionPage(props: Props) {
  return (
    <AppShell backHref="/admin/formations" backLabel="Toutes les sessions" width="wide">
      <Suspense
        fallback={
          <section className="admin-panel">
            <p className="access-description">Chargement de la session…</p>
          </section>
        }
      >
        <EditTrainingSession params={props.params} />
      </Suspense>
    </AppShell>
  );
}

async function EditTrainingSession({ params }: Pick<Props, "params">) {
  await requireAdmin();
  const { id } = await params;
  const session = await getTrainingSessionForAdmin(id);
  if (!session) {
    notFound();
  }

  const registered = session.registrations.length;

  return (
    <section className="admin-panel admin-detail" aria-labelledby="edit-session-title">
      <p className="eyebrow">Administration · Session de formation</p>
      <h1 id="edit-session-title">{session.title}</h1>
      <p className="access-description">
        {formatSessionDates(session.startsAt, session.endsAt)} · {registered} inscrit
        {registered > 1 ? "s" : ""} · {describePlaces(session.capacity, registered)}. Créée le{" "}
        {formatDate(session.createdAt)}, modifiée le {formatDate(session.updatedAt)}.
      </p>

      <TrainingSessionForm
        limits={TRAINING_LIMITS}
        session={{
          id: session.id,
          title: session.title,
          track: session.track,
          description: session.description,
          location: session.location,
          startsAt: toDateTimeLocal(session.startsAt),
          endsAt: toDateTimeLocal(session.endsAt),
          capacity: session.capacity === null ? "" : String(session.capacity),
          status: session.status,
        }}
        {...trainingFormOptions()}
      />

      <div className="dashboard-block-head admin-section-head">
        <h2 id="registrations-title">Inscrits</h2>
        {registered > 0 && (
          <a
            className="button button-ghost button-small"
            download
            href={`/admin/export/inscriptions?session=${encodeURIComponent(session.id)}`}
          >
            Exporter en CSV
          </a>
        )}
      </div>
      {registered === 0 ? (
        <p className="access-next">Personne n’est encore inscrit à cette session.</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table" aria-labelledby="registrations-title">
            <thead>
              <tr>
                <th scope="col">Nom</th>
                <th scope="col">Contact</th>
                <th scope="col">Inscrit le</th>
              </tr>
            </thead>
            <tbody>
              {session.registrations.map((registration) => (
                <tr key={registration.id}>
                  <td>
                    <b>{registration.user.name}</b>
                  </td>
                  <td>
                    <a className="text-link" href={`mailto:${registration.user.email}`}>
                      {registration.user.email}
                    </a>
                    {registration.user.phone && <small>{registration.user.phone}</small>}
                  </td>
                  <td>{formatDate(registration.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
