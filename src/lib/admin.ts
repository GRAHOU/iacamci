import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getPrismaClient } from "@/lib/db";

const ADMIN_ROLES = ["SUPER_ADMIN", "ADMIN"] as const;

export const isAdmin = cache(async (userId: string) => {
  const role = await getPrismaClient().userRole.findFirst({
    where: { userId, role: { in: [...ADMIN_ROLES] } },
    select: { id: true },
  });
  return role !== null;
});

/**
 * Returns the signed-in admin, or redirects: to the sign-in page for visitors
 * and to the member area for members without an admin role.
 */
export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/connexion");
  }

  if (!(await isAdmin(user.id))) {
    redirect("/espace");
  }

  return user;
}
