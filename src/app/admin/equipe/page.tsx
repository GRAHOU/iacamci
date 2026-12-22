import type { Metadata } from "next";
import { Suspense } from "react";
import { revokeAdmin } from "@/app/actions/team";
import AdminTabs from "@/components/admin-tabs";
import AppShell from "@/components/app-shell";
import GrantAdminForm from "@/components/grant-admin-form";
import { requireAdmin } from "@/lib/admin";
import { formatDate } from "@/lib/membership";
import { privatePageRobots } from "@/lib/seo";
import { getAdminTeam } from "@/lib/team";

export const metadata: Metadata = {
  title: "Équipe — Administration",
  robots: privatePageRobots,
};

const notices: Record<string, { text: string; error?: boolean }> = {
  ajoute: { text: "L’accès administrateur a été donné." },
  deja: { text: "Ce compte était déjà administrateur." },
  retire: { text: "L’accès administrateur a été retiré." },
  inchange: { text: "Ce compte n’avait plus d’accès administrateur à retirer." },
  "soi-meme": {
    text: "Vous ne pouvez pas retirer votre propre accès : demandez à un autre administrateur.",
    error: true,
  },
};

export default function AdminTeamPage(props: PageProps<"/admin/equipe">) {
  return (
    <AppShell backHref="/espace" backLabel="Mon espace" width="wide">
      <section className="admin-panel" aria-labelledby="admin-team-title">
        <p className="eyebrow">Administration</p>
        <h1 id="admin-team-title">Équipe</h1>
        <AdminTabs current="equipe" />
        <Suspense fallback={<p className="access-description">Chargement de l’équipe…</p>}>
          <TeamList searchParams={props.searchParams} />
        </Suspense>
      </section>
    </AppShell>
  );
}

async function TeamList({
  searchParams,
}: {
  searchParams: PageProps<"/admin/equipe">["searchParams"];
}) {
  const admin = await requireAdmin();
  const [{ role }, team] = await Promise.all([searchParams, getAdminTeam()]);
  const notice = typeof role === "string" ? notices[role] : undefined;

  return (
    <>
      {notice && (
        <p className={notice.error ? "auth-error" : "auth-success"} role={notice.error ? "alert" : "status"}>
          {notice.text}
        </p>
      )}

      <p className="access-next team-intro">
        Les administrateurs voient les demandes d’adhésion, les membres, les messages et toutes les
        données de l’administration. Ne donnez cet accès qu’aux personnes de l’équipe qui en ont
        besoin.
      </p>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th scope="col">Administrateur</th>
              <th scope="col">Rôle</th>
              <th scope="col">Depuis</th>
              <th scope="col">
                <span className="visually-hidden">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {team.map((member) => {
              const isSelf = member.id === admin.id;
              return (
                <tr key={member.id}>
                  <td>
                    <b>
                      {member.name}
                      {isSelf && " (vous)"}
                    </b>
                    <small>{member.email}</small>
                  </td>
                  <td>
                    <span className={`status-badge ${member.superAdmin ? "status-accepted" : ""}`}>
                      {member.superAdmin ? "Super administrateur" : "Administrateur"}
                    </span>
                    {!member.isActive && <small>Compte désactivé</small>}
                  </td>
                  <td>
                    {formatDate(member.since)}
                    {member.grantedBy && <small>Ajouté par {member.grantedBy}</small>}
                  </td>
                  <td>
                    <div className="table-actions">
                      {member.admin && !member.superAdmin && !isSelf && (
                        <form action={revokeAdmin}>
                          <input name="userId" type="hidden" value={member.id} />
                          <button
                            aria-label={`Retirer l’accès administrateur de ${member.name}`}
                            className="button button-ghost button-small"
                            type="submit"
                          >
                            Retirer l’accès
                          </button>
                        </form>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <h2 className="team-grant-title">Ajouter un administrateur</h2>
      <GrantAdminForm />
    </>
  );
}
