"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSession, getCurrentUser } from "@/lib/auth";
import { getPrismaClient } from "@/lib/db";
import {
  clearLoginFailures,
  getClientIpHash,
  getLoginBlockMinutes,
  recordLoginFailure,
} from "@/lib/login-throttle";
import { hashPassword, verifyPassword } from "@/lib/password";

export type ProfileFormState = {
  error?: string;
  success?: string;
  fields?: { name: string; phone: string };
};

export type PasswordFormState = {
  error?: string;
  success?: string;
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
