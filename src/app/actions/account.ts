"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { DELETE_CONFIRMATION_WORD } from "@/lib/account-deletion";
import { createSession, deleteSession, getCurrentUser } from "@/lib/auth";
import { getPrismaClient } from "@/lib/db";
import {
  clearLoginFailures,
  getClientIpHash,
  getLoginBlockMinutes,
  recordLoginFailure,
} from "@/lib/login-throttle";
import { hashPassword, verifyPassword } from "@/lib/password";
import { deleteTokens } from "@/lib/tokens";
import { TRAINING_TAG } from "@/lib/training";

export type ProfileFormState = {
  error?: string;
  success?: string;
  fields?: { name: string; phone: string };
};

export type PasswordFormState = {
  error?: string;
  success?: string;
};

export type DeleteAccountState = {
  error?: string;
};

const UNAVAILABLE = "Le service est momentanément indisponible. Réessayez dans quelques instants.";

function getStringField(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function reportError(step: string, error: unknown) {
  const errorType = error instanceof Error ? error.name : "Unknown error";
  console.error(`Account ${step} failed (${errorType})`);
}

async function requireUser() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/connexion");
  }
  return user;
}

export async function updateProfile(
  _previousState: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  const user = await requireUser();
  const fields = {
    name: getStringField(formData, "name").trim().replace(/\s+/g, " "),
    phone: getStringField(formData, "phone").trim(),
  };

  if (fields.name.length < 2 || fields.name.length > 80) {
    return { error: "Le nom doit contenir entre 2 et 80 caractères.", fields };
  }
  if (fields.phone.length > 30 || (fields.phone && !/^[+\d\s().-]{6,}$/.test(fields.phone))) {
    return { error: "Le numéro de téléphone n’est pas valide.", fields };
  }

  try {
    await getPrismaClient().$transaction([
      getPrismaClient().user.update({
        where: { id: user.id },
        data: { name: fields.name, phone: fields.phone || null },
        select: { id: true },
      }),
      getPrismaClient().auditLog.create({
        data: {
          actorId: user.id,
          action: "user.profile_updated",
          targetType: "User",
          targetId: user.id,
        },
      }),
    ]);
  } catch (error) {
    reportError("profile update", error);
    return { error: UNAVAILABLE, fields };
  }

  revalidatePath("/espace", "layout");
  return { success: "Vos informations ont été enregistrées.", fields };
}

export async function changePassword(
  _previousState: PasswordFormState,
  formData: FormData,
): Promise<PasswordFormState> {
  const user = await requireUser();
  const currentPassword = getStringField(formData, "currentPassword");
  const newPassword = getStringField(formData, "newPassword");
  const confirmPassword = getStringField(formData, "confirmPassword");

  if (currentPassword.length === 0 || currentPassword.length > 128) {
    return { error: "Saisissez votre mot de passe actuel." };
  }
  if (newPassword.length < 6 || newPassword.length > 128) {
    return { error: "Le nouveau mot de passe doit contenir entre 6 et 128 caractères." };
  }
  if (newPassword !== confirmPassword) {
    return { error: "Les deux nouveaux mots de passe ne sont pas identiques." };
  }
  if (newPassword === currentPassword) {
    return { error: "Choisissez un mot de passe différent de l’actuel." };
  }

  // Mêmes limites que la connexion : on ne peut pas deviner le mot de passe
  // d’une session restée ouverte en essayant ici sans limite.
  let ipHash: string | null = null;
  try {
    ipHash = await getClientIpHash();
    const blockMinutes = await getLoginBlockMinutes(user.email, ipHash);
    if (blockMinutes !== null) {
      return {
        error: `Trop de tentatives. Réessayez dans ${blockMinutes} minute${blockMinutes > 1 ? "s" : ""}.`,
      };
    }
  } catch (error) {
    ipHash = null;
    reportError("throttle check", error);
  }

  const prisma = getPrismaClient();
  let passwordHash: string | null;
  try {
    const record = await prisma.user.findUnique({
      where: { id: user.id },
      select: { passwordHash: true },
    });
    passwordHash = record?.passwordHash ?? null;
  } catch (error) {
    reportError("password lookup", error);
    return { error: UNAVAILABLE };
  }

  if (!passwordHash || !(await verifyPassword(currentPassword, passwordHash))) {
    if (ipHash) {
      try {
        await recordLoginFailure(user.email, ipHash);
      } catch (error) {
        reportError("throttle record", error);
      }
    }
    return { error: "Le mot de passe actuel est incorrect." };
  }

  try {
    const newHash = await hashPassword(newPassword);
    // Toutes les sessions sont fermées (autres téléphones, ordinateurs…),
    // puis une nouvelle est ouverte pour l’appareil actuel.
    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: { passwordHash: newHash },
        select: { id: true },
      }),
      prisma.session.deleteMany({ where: { userId: user.id } }),
      prisma.auditLog.create({
        data: {
          actorId: user.id,
          action: "user.password_changed",
          targetType: "User",
          targetId: user.id,
        },
      }),
    ]);
    await createSession(user.id);
  } catch (error) {
    reportError("password change", error);
    return { error: UNAVAILABLE };
  }

  if (ipHash) {
    try {
      await clearLoginFailures(user.email);
    } catch (error) {
      reportError("throttle clear", error);
    }
  }

  return {
    success:
      "Votre mot de passe a été changé. Vos autres appareils ont été déconnectés.",
  };
}

/**
 * Supprime le compte du membre connecté et les données qui y sont liées
 * (demandes et adhésions, inscriptions aux sessions, sessions de connexion).
 * Le journal d’audit garde une trace de la suppression, sans données personnelles.
 */
export async function deleteAccount(
  _previousState: DeleteAccountState,
  formData: FormData,
): Promise<DeleteAccountState> {
  const user = await requireUser();
  const password = getStringField(formData, "password");
  const confirmation = getStringField(formData, "confirmation").trim().toUpperCase();

  if (confirmation !== DELETE_CONFIRMATION_WORD) {
    return { error: `Recopiez le mot ${DELETE_CONFIRMATION_WORD} pour confirmer.` };
  }
  if (password.length === 0 || password.length > 128) {
    return { error: "Saisissez votre mot de passe." };
  }

  let ipHash: string | null = null;
  try {
    ipHash = await getClientIpHash();
    const blockMinutes = await getLoginBlockMinutes(user.email, ipHash);
    if (blockMinutes !== null) {
      return {
        error: `Trop de tentatives. Réessayez dans ${blockMinutes} minute${blockMinutes > 1 ? "s" : ""}.`,
      };
    }
  } catch (error) {
    ipHash = null;
    reportError("throttle check", error);
  }

  const prisma = getPrismaClient();
  let record: { passwordHash: string | null; roles: number; payments: number } | null;
  try {
    const found = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        passwordHash: true,
        _count: {
          select: {
            roles: { where: { role: { in: ["SUPER_ADMIN", "ADMIN"] } } },
            payments: true,
          },
        },
      },
    });
    record = found
      ? { passwordHash: found.passwordHash, roles: found._count.roles, payments: found._count.payments }
      : null;
  } catch (error) {
    reportError("delete lookup", error);
    return { error: UNAVAILABLE };
  }

  if (!record?.passwordHash || !(await verifyPassword(password, record.passwordHash))) {
    if (ipHash) {
      try {
        await recordLoginFailure(user.email, ipHash);
      } catch (error) {
        reportError("throttle record", error);
      }
    }
    return { error: "Le mot de passe est incorrect." };
  }

  // Un administrateur doit d’abord rendre son accès : l’équipe ne peut pas se
  // retrouver sans administrateur par erreur.
  if (record.roles > 0) {
    return {
      error:
        "Votre compte a un accès administrateur. Demandez à un autre administrateur de le retirer (Administration → Équipe), puis revenez ici.",
    };
  }
  // Les cotisations enregistrées doivent être conservées (comptabilité).
  if (record.payments > 0) {
    return {
      error:
        "Des cotisations sont enregistrées sur votre compte : écrivez à l’équipe IA CAMP CI pour le supprimer.",
    };
  }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.auditLog.create({
        data: { action: "user.deleted", targetType: "User", targetId: user.id },
      });
      // Les adhésions pointent vers les demandes : elles partent en premier.
      await tx.membership.deleteMany({ where: { userId: user.id } });
      await tx.membershipApplication.deleteMany({ where: { userId: user.id } });
      await tx.loginAttempt.deleteMany({ where: { email: user.email } });
      await deleteTokens("password-reset", user.email, tx);
      await deleteTokens("email-verification", user.email, tx);
      // Sessions, rôles, inscriptions aux formations : supprimés avec le compte.
      await tx.user.delete({ where: { id: user.id }, select: { id: true } });
    });
  } catch (error) {
    reportError("account deletion", error);
    return { error: UNAVAILABLE };
  }

  try {
    await deleteSession();
  } catch (error) {
    reportError("session cookie removal", error);
  }
  // Les places restantes des sessions publiques changent.
  updateTag(TRAINING_TAG);
  redirect("/compte-supprime");
}
