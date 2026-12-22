import type { CSSProperties } from "react";
import Link from "next/link";
import {
  describePlaces,
  formatSessionDates,
  getTrack,
  getUpcomingSessions,
  placesLeft,
} from "@/lib/training";

/** Cartes des prochaines sessions, pour la page Formations. */
export async function UpcomingSessions() {
  const sessions = await getUpcomingSessions();

  if (sessions.length === 0) {
    return (
      <div className="session-empty" data-reveal="up">
        <span className="event-icon" aria-hidden="true">✦</span>
        <p>
          Les prochaines sessions seront annoncées ici. Créez votre compte pour pouvoir vous inscrire
          dès leur ouverture.
        </p>
        <Link className="text-link" href="/inscription">
          Créer mon compte <span aria-hidden="true">→</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="session-grid">
      {sessions.map((session, index) => {
        const track = getTrack(session.track);
        const full = placesLeft(session.capacity, session.registered) === 0;
        return (
          <article
            aria-labelledby={`public-session-${session.id}`}
            className={`session-tile accent-${track.accent}`}
            data-reveal="up"
            key={session.id}
            style={{ "--delay": `${(index % 2) * 90}ms` } as CSSProperties}
          >
            <p className="session-track">{track.title}</p>
            <h3 id={`public-session-${session.id}`}>{session.title}</h3>
            <ul className="session-facts">
              <li>
                <span>Quand</span>
                <time dateTime={session.startsAt.toISOString()}>
                  {formatSessionDates(session.startsAt, session.endsAt)}
                </time>
              </li>
              <li>
                <span>Où</span>
                {session.location}
              </li>
              <li>
                <span>Places</span>
                {describePlaces(session.capacity, session.registered)}
              </li>
            </ul>
            <p className="session-description">{session.description}</p>
            {full ? (
              <span className="session-full">Session complète</span>
            ) : (
              <Link className="button button-primary button-small" href={`/espace/formations#session-${session.id}`}>
                M’inscrire <span aria-hidden="true">→</span>
              </Link>
            )}
          </article>
        );
      })}
    </div>
  );
}

/** Une ligne sur la prochaine session, ou le message d’attente s’il n’y en a pas. */
export async function NextSessionHint({ fallback }: { fallback: string }) {
  const [next] = await getUpcomingSessions();
  if (!next) {
    return <>{fallback}</>;
  }
  const dates = formatSessionDates(next.startsAt, next.endsAt);
  return (
    <>
      Prochaine session : <b>{next.title}</b>, {dates.charAt(0).toLowerCase()}
      {dates.slice(1)}.
    </>
  );
}

/** Nombre de sessions annoncées, pour la légende de la photo de la page Formations. */
export async function SessionCountCaption() {
  const sessions = await getUpcomingSessions();
  if (sessions.length === 0) {
    return <>Sessions bientôt annoncées</>;
  }
  return (
    <>
      {sessions.length} session{sessions.length > 1 ? "s" : ""} à venir
    </>
  );
}
