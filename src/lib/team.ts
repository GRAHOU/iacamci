import "server-only";

import { getPrismaClient } from "@/lib/db";

/** Comptes qui ont accès à l’administration, avec qui leur a donné ce rôle. */
export async function getAdminTeam() {
  const roles = await getPrismaClient().userRole.findMany({
    where: { role: { in: ["SUPER_ADMIN", "ADMIN"] } },
    orderBy: { createdAt: "asc" },
    select: {
      role: true,
      createdAt: true,
      grantedBy: { select: { name: true } },
      user: { select: { id: true, name: true, email: true, isActive: true } },
    },
  });

  // Un compte peut avoir les deux rôles : une seule ligne par personne.
  const team = new Map<
    string,
    {
      id: string;
      name: string;
      email: string;
      isActive: boolean;
      superAdmin: boolean;
      admin: boolean;
      since: Date;
      grantedBy: string | null;
    }
  >();
  for (const entry of roles) {
    const existing = team.get(entry.user.id);
    if (existing) {
      existing.superAdmin ||= entry.role === "SUPER_ADMIN";
      existing.admin ||= entry.role === "ADMIN";
      continue;
    }
    team.set(entry.user.id, {
      ...entry.user,
      superAdmin: entry.role === "SUPER_ADMIN",
      admin: entry.role === "ADMIN",
      since: entry.createdAt,
      grantedBy: entry.grantedBy?.name ?? null,
    });
  }
  return [...team.values()];
}
