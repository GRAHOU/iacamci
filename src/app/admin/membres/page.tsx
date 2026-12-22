import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import AdminTabs from "@/components/admin-tabs";
import AppShell from "@/components/app-shell";
import { requireAdmin } from "@/lib/admin";
import {
  effectiveMembershipStatus,
  getMemberCounts,
  getMembersForAdmin,
  MEMBER_FILTERS,
  MEMBER_SEARCH_MAX,
  parseMemberFilter,
  parseMemberSearch,
} from "@/lib/members";
import { formatDate, formatXof, membershipStatusLabels } from "@/lib/membership";
import { privatePageRobots } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Membres — Administration",
  robots: privatePageRobots,
};

export default function AdminMembersPage(props: PageProps<"/admin/membres">) {
  return (
    <AppShell backHref="/espace" backLabel="Mon espace" width="wide">
      <section className="admin-panel" aria-labelledby="admin-members-title">
        <p className="eyebrow">Administration</p>
        <h1 id="admin-members-title">Membres</h1>
        <AdminTabs current="membres" />
        <Suspense fallback={<p className="access-description">Chargement des membres…</p>}>
          <MemberList searchParams={props.searchParams} />
        </Suspense>
      </section>
    </AppShell>
  );
}

function filterHref(status: string | undefined, search: string) {
  const params = new URLSearchParams();
  if (status) params.set("statut", status);
  if (search) params.set("q", search);
  const query = params.toString();
  return query ? `/admin/membres?${query}` : "/admin/membres";
}

async function MemberList({
  searchParams,
}: {
  searchParams: PageProps<"/admin/membres">["searchParams"];
}) {
  await requireAdmin();

  const { statut, q } = await searchParams;
  const status = parseMemberFilter(statut);
  const search = parseMemberSearch(q);
  const [counts, members] = await Promise.all([
    getMemberCounts(),
    getMembersForAdmin({ status, search }),
  ]);
  const total = MEMBER_FILTERS.reduce((sum, key) => sum + counts[key], 0);
  const now = new Date();

  return (
    <>
      <form action="/admin/membres" className="admin-search" role="search">
        {status && <input name="statut" type="hidden" value={status} />}
        <label className="visually-hidden" htmlFor="member-search">
          Rechercher un membre
        </label>
        <input
          defaultValue={search}
          id="member-search"
          maxLength={MEMBER_SEARCH_MAX}
          name="q"
          placeholder="Nom, e-mail ou téléphone"
          type="search"
        />
        <button className="button button-ghost button-small" type="submit">
          Rechercher
        </button>
        {search && (
          <Link className="text-link" href={filterHref(status, "")}>
            Effacer
          </Link>
        )}
      </form>

      <div className="admin-filter-row">
        <nav className="admin-filters" aria-label="Filtrer par statut d’adhésion">
          <Link aria-current={status ? undefined : "page"} href={filterHref(undefined, search)}>
            Tous <span>{total}</span>
          </Link>
          {MEMBER_FILTERS.map((key) => (
            <Link
              aria-current={status === key ? "page" : undefined}
              href={filterHref(key, search)}
              key={key}
            >
              {membershipStatusLabels[key]} <span>{counts[key]}</span>
            </Link>
          ))}
        </nav>
        {members.length > 0 && (
          <a
            className="button button-ghost button-small"
            download
            href={filterHref(status, search).replace("/admin/membres", "/admin/export/membres")}
          >
            Exporter en CSV
          </a>
        )}
      </div>

      {members.length === 0 ? (
        <p className="access-next">
          {search
            ? `Aucun membre ne correspond à « ${search} ».`
            : total === 0
              ? "Aucun membre pour le moment. Une adhésion est créée quand une demande est acceptée."
              : "Aucun membre pour ce filtre."}
        </p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col">Membre</th>
                <th scope="col">Catégorie</th>
                <th scope="col">Cotisation</th>
                <th scope="col">Validité</th>
                <th scope="col">Statut</th>
              </tr>
            </thead>
            <tbody>
              {members.map((member) => {
                const memberStatus = effectiveMembershipStatus(member, now);
                return (
                  <tr key={member.id}>
                    <td>
                      <Link href={`/admin/demandes/${member.applicationId}`}>
                        <b>{member.user.name}</b>
                      </Link>
                      <small>
                        {member.user.email}
                        {member.user.phone && ` · ${member.user.phone}`}
                      </small>
                    </td>
                    <td>{member.category.name}</td>
                    <td>{formatXof(member.feeXof)}</td>
                    <td>
                      {member.startsAt && member.endsAt ? (
                        <>
                          Jusqu’au {formatDate(member.endsAt)}
                          <small>Depuis le {formatDate(member.startsAt)}</small>
                        </>
                      ) : (
                        <>
                          Pas encore commencée
                          <small>Acceptée le {formatDate(member.createdAt)}</small>
                        </>
                      )}
                    </td>
                    <td>
                      <span
                        className={`status-badge membership-${memberStatus.toLowerCase()}`}
                      >
                        {membershipStatusLabels[memberStatus]}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {members.length === 100 && (
        <p className="auth-hint">
          Seuls les 100 membres les plus récents sont affichés. Utilisez la recherche pour en
          trouver un autre.
        </p>
      )}
    </>
  );
}
