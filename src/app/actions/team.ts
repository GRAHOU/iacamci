"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { getPrismaClient } from "@/lib/db";

export type GrantAdminState = {
  error?: string;
  email?: string;
};

function getStringField(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

/** Donne le rôle ADMIN à un compte qui existe déjà sur le site. */
export async function grantAdmin(
  _previousState: GrantAdminState,
  formData: FormData,
): Promise<GrantAdminState> {
  const admin = await requireAdmin();
  const email = getStringField(formData, "email").trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Indiquez une adresse e-mail valide.", email };
  }

  let outcome: "ajoute" | "deja";
  try {
    outcome = await getPrismaClient().$transaction(async (tx) => {
      const user = await tx.user.findUnique({
        where: { email },
        select: { id: true, isActive: true },
      });
      if (!user || !user.isActive) {
        throw new UserNotFoundError();
      }
      const created = await tx.userRole.createMany({
        data: [{ userId: user.id, role: "ADMIN", grantedById: admin.id }],
        skipDuplicates: true,
      });
      if (created.count === 0) {
        return "deja";
      }
      await tx.auditLog.create({
        data: {
          actorId: admin.id,
          action: "user_role.granted",
          targetType: "User",
          targetId: user.id,
          details: { role: "ADMIN" },
        },
      });
      return "ajoute";
    });
  } catch (error) {
    if (error instanceof UserNotFoundError) {
      return {
        error:
          "Aucun compte actif n’utilise cette adresse. La personne doit d’abord créer son compte sur le site.",
        email,
      };
    }
    const errorType = error instanceof Error ? error.name : "Unknown error";
    console.error(`Admin grant failed (${errorType})`);
    return {
      error: "Le service est momentanément indisponible. Réessayez dans quelques instants.",
      email,
    };
  }

  revalidatePath("/admin/equipe");
  redirect(`/admin/equipe?role=${outcome}`);
}

class UserNotFoundError extends Error {}

/**
 * Retire le rôle ADMIN. On ne peut pas se le retirer soi-même (pour qu’il reste
 * toujours au moins un administrateur), ni retirer le rôle SUPER_ADMIN ici.
 */
export async function revokeAdmin(formData: FormData) {
  const admin = await requireAdmin();
  const userId = getStringField(formData, "userId");
  if (!userId) {
    redirect("/admin/equipe");
  }
  if (userId === admin.id) {
    redirect("/admin/equipe?role=soi-meme");
  }

  const removed = await getPrismaClient().$transaction(async (tx) => {
    const deleted = await tx.userRole.deleteMany({ where: { userId, role: "ADMIN" } });
    if (deleted.count === 0) {
      return false;
    }
    await tx.auditLog.create({
      data: {
        actorId: admin.id,
        action: "user_role.revoked",
        targetType: "User",
        targetId: userId,
        details: { role: "ADMIN" },
      },
    });
    return true;
  });

  revalidatePath("/admin/equipe");
  redirect(`/admin/equipe?role=${removed ? "retire" : "inchange"}`);
}
