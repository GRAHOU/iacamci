import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { updateContactStatus } from "@/app/actions/contact";
import AdminTabs from "@/components/admin-tabs";
import AppShell from "@/components/app-shell";
import { requireAdmin } from "@/lib/admin";
import {
  CONTACT_STATUSES,
  contactStatusLabels,
  contactSubjectLabel,
  getContactCounts,
  getContactMessages,
  parseContactStatusFilter,
} from "@/lib/contact";
import { formatDate } from "@/lib/membership";
import { privatePageRobots } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Messages — Administration",
  robots: privatePageRobots,
};

export default function AdminMessagesPage(props: PageProps<"/admin/messages">) {
  return (
    <AppShell backHref="/espace" backLabel="Mon espace" width="wide">
      <section className="admin-panel" aria-labelledby="admin-messages-title">
        <p className="eyebrow">Administration</p>
        <h1 id="admin-messages-title">Messages de contact</h1>
        <AdminTabs current="messages" />
        <Suspense fallback={<p className="access-description">Chargement des messages…</p>}>
          <MessageList searchParams={props.searchParams} />
        </Suspense>
      </section>
    </AppShell>
  );
}

async function MessageList({
  searchParams,
}: {
  searchParams: PageProps<"/admin/messages">["searchParams"];
}) {
  await requireAdmin();

  const { statut } = await searchParams;
  const status = parseContactStatusFilter(statut);
  const [counts, messages] = await Promise.all([getContactCounts(), getContactMessages(status)]);
  const total = CONTACT_STATUSES.reduce((sum, key) => sum + (counts[key] ?? 0), 0);

  return (
    <>
      <nav className="admin-filters" aria-label="Filtrer par statut">
        <Link aria-current={status ? undefined : "page"} href="/admin/messages">
          Tous <span>{total}</span>
        </Link>
        {CONTACT_STATUSES.map((key) => (
          <Link
            aria-current={status === key ? "page" : undefined}
            href={`/admin/messages?statut=${key}`}
            key={key}
          >
            {contactStatusLabels[key]} <span>{counts[key] ?? 0}</span>
          </Link>
        ))}
      </nav>

      {messages.length === 0 ? (
        <p className="access-next">
          {total === 0
            ? "Aucun message pour le moment. Les messages envoyés depuis la page Contact arrivent ici."
            : "Aucun message pour ce filtre."}
        </p>
      ) : (
        <div className="opportunity-requests">
          {messages.map((message) => (
            <article className="application-card" key={message.id}>
              <div className="application-head">
                <div>
                  <b>{message.name}</b>
                  <p className="application-meta">
                    {contactSubjectLabel(message.subject)} · reçu le {formatDate(message.createdAt)}
                  </p>
                </div>
                <span className={`status-badge contact-${message.status.toLowerCase()}`}>
                  {contactStatusLabels[message.status]}
                </span>
              </div>
              <p>
                <a
                  className="text-link"
                  href={`mailto:${message.email}?subject=${encodeURIComponent(`Re : ${contactSubjectLabel(message.subject)}`)}`}
                >
                  Répondre à {message.email}
                </a>
              </p>
              <p className="motivation-text">{message.message}</p>
              {message.handledAt && message.handledBy && (
                <p className="application-meta">
                  Mis à jour le {formatDate(message.handledAt)} par {message.handledBy.name}
                </p>
              )}
              <form action={updateContactStatus} className="status-actions">
                <input name="id" type="hidden" value={message.id} />
                {CONTACT_STATUSES.filter((key) => key !== message.status).map((key) => (
                  <button
                    className="button button-ghost button-small"
                    key={key}
                    name="status"
                    type="submit"
                    value={key}
                  >
                    Marquer « {contactStatusLabels[key]} »
                  </button>
                ))}
              </form>
            </article>
          ))}
        </div>
      )}
      {messages.length === 100 && (
        <p className="auth-hint">Seuls les 100 messages les plus récents sont affichés.</p>
      )}
    </>
  );
}
