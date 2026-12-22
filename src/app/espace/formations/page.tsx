import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { cancelRegistration, registerForSession } from "@/app/actions/training";
import AppShell from "@/components/app-shell";
import { getCurrentUser } from "@/lib/auth";
import { privatePageRobots } from "@/lib/seo";
import {
  describePlaces,
  formatSessionDates,
  getMemberTraining,
  getTrack,
  placesLeft,
} from "@/lib/training";

export const metadata: Metadata = {
  title: "Mes formations",
  robots: privatePageRobots,
};

const notices: Record<string, { text: string; error?: boolean }> = {
  confirmee: { text: "Votre inscription est enregistrée. À bientôt en session !" },
  annulee: { text: "Votre inscription a été annulée." },
  deja: { text: "Vous êtes déjà inscrit à cette session." },
  complet: { text: "Désolé, cette session est complète.", error: true },
  fermee: { text: "Les inscriptions à cette session sont fermées.", error: true },
  erreur: {
    text: "Le service est momentanément indisponible. Réessayez dans quelques instants.",
    error: true,
  },
};

export default function MemberTrainingPage(props: PageProps<"/espace/formations">) {
  return (
    <AppShell backHref="/espace" backLabel="Mon espace" width="medium">
      <Suspense
        fallback={
          <section className="access-card">
            <p className="access-description">Chargement des sessions…</p>
          </section>
        }
      >
        <MemberTraining searchParams={props.searchParams} />
      </Suspense>
    </AppShell>
  );
}

async function MemberTraining({
  searchParams,
}: {
  searchParams: PageProps<"/espace/formations">["searchParams"];
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/connexion");
  }

  const [{ inscription }, { open, registrations, now }] = await Promise.all([
    searchParams,
    getMemberTraining(user.id),
  ]);
  const notice = typeof inscription === "string" ? notices[inscription] : undefined;

  return (
    <section className="access-card" aria-labelledby="training-title">
      <p className="eyebrow">Votre espace IA CAMP CI</p>
      <h1 id="training-title">Mes formations</h1>
      <p className="access-description">
        Inscrivez-vous aux prochaines sessions et retrouvez ici celles que vous suivez.
      </p>

      {notice && (
        <p className={notice.error ? "auth-error" : "auth-success"} role={notice.error ? "alert" : "status"}>
          {notice.text}
        </p>
      )}

      <section className="space-panel" aria-labelledby="my-sessions-title">
        <h2 id="my-sessions-title">Mes inscriptions</h2>
        {registrations.length === 0 ? (
          <p className="access-next">Vous n’êtes inscrit à aucune session pour le moment.</p>
        ) : (
          registrations.map(({ id, session }) => {
            const canceled = session.status === "CANCELED";
            const finished = session.endsAt < now;
            const started = session.startsAt <= now;
            const label = canceled ? "Annulée" : finished ? "Terminée" : started ? "En cours" : "À venir";
            const badge = canceled ? "status-rejected" : finished ? "" : "status-accepted";
            return (
              <article className="application-card session-card" key={id}>
                <div className="application-head">
                  <b>{session.title}</b>
                  <span className={`status-badge ${badge}`}>{label}</span>
                </div>
                <p className="application-meta">
                  {getTrack(session.track).title} · {formatSessionDates(session.startsAt, session.endsAt)} ·{" "}
                  {session.location}
                </p>
                {canceled && (
                  <p className="application-note">
                    Cette session a été annulée par l’équipe. Nous vous tiendrons informé d’une
                    nouvelle date.
                  </p>
                )}
                {!canceled && !started && (
                  <form action={cancelRegistration}>
                    <input name="sessionId" type="hidden" value={session.id} />
                    <button
                      aria-label={`Annuler mon inscription à ${session.title}`}
                      className="button button-ghost button-small"
                      type="submit"
                    >
                      Annuler mon inscription
                    </button>
                  </form>
                )}
              </article>
            );
          })
        )}
      </section>

      <section className="space-panel" aria-labelledby="open-sessions-title">
        <h2 id="open-sessions-title">Sessions ouvertes</h2>
        {open.length === 0 ? (
          <p className="access-next">
            Aucune autre session n’est ouverte aux inscriptions pour le moment. Les prochaines
            seront annoncées sur la page Formations.
          </p>
        ) : (
          open.map((session) => {
            const registered = session._count.registrations;
            const full = placesLeft(session.capacity, registered) === 0;
            return (
              <article className="application-card session-card" id={`session-${session.id}`} key={session.id}>
                <div className="application-head">
                  <b>{session.title}</b>
                  <span className={`status-badge ${full ? "status-rejected" : "status-submitted"}`}>
                    {describePlaces(session.capacity, registered)}
                  </span>
                </div>
                <p className="application-meta">
                  {getTrack(session.track).title} · {formatSessionDates(session.startsAt, session.endsAt)} ·{" "}
                  {session.location}
                </p>
                <p className="session-description">{session.description}</p>
                {!full && (
                  <form action={registerForSession}>
                    <input name="sessionId" type="hidden" value={session.id} />
                    <button
                      aria-label={`M’inscrire à ${session.title}`}
                      className="button button-primary button-small"
                      type="submit"
                    >
                      M’inscrire
                    </button>
                  </form>
                )}
              </article>
            );
          })
        )}
      </section>
    </section>
  );
}
