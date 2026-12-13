"use server";

import { redirect } from "next/navigation";
import { after } from "next/server";
import { sendPasswordResetLink } from "@/lib/account-emails";
import { createSession } from "@/lib/auth";
import { getPrismaClient } from "@/lib/db";
import { clearLoginFailures } from "@/lib/login-throttle";
import { hashPassword } from "@/lib/password";
import { deleteTokens, findTokenEmail } from "@/lib/tokens";

export type ForgotPasswordState = {
  error?: string;
  sentTo?: string;
};

export type ResetPasswordState = {
  error?: string;
};

const UNAVAILABLE = "Le service est momentanément indisponible. Réessayez dans quelques instants.";

function getStringField(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function validEmail(email: string) {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function reportError(step: string, error: unknown) {
  const errorType = error instanceof Error ? error.name : "Unknown error";
  console.error(`Password reset ${step} failed (${errorType})`);
}

/**
 * Envoie un lien de réinitialisation. La réponse est la même que le compte
 * existe ou non, pour ne pas révéler quelles adresses sont inscrites.
 */
export async function requestPasswordReset(
  _previousState: ForgotPasswordState,
  formData: FormData,
): Promise<ForgotPasswordState> {
  const email = getStringField(formData, "email").trim().toLowerCase();

  // Champ invisible pour les humains : s’il est rempli, c’est un robot.
  if (getStringField(formData, "website")) {
    return { sentTo: email };
  }

  if (!validEmail(email)) {
    return { error: "Saisissez une adresse e-mail valide." };
  }

  if (!process.env.DATABASE_URL) {
    return { error: "Ce service n’est pas encore configuré sur le site. Réessayez plus tard." };
  }

  try {
    const user = await getPrismaClient().user.findUnique({
      where: { email },
      select: { email: true, name: true, isActive: true },
    });
    if (user?.isActive) {
      // Envoi après la réponse : le temps de réponse ne révèle pas si le compte existe.
      // Au-delà de quelques liens encore valides, plus rien n’est envoyé à cette
      // adresse pendant une heure : le formulaire ne peut pas servir à la bombarder.
      after(async () => {
        try {
          await sendPasswordResetLink(user);
        } catch (error) {
          reportError("send", error);
        }
      });
    }
  } catch (error) {
    reportError("request", error);
    return { error: UNAVAILABLE };
  }

  return { sentTo: email };
}

export async function resetPassword(
  _previousState: ResetPasswordState,
  formData: FormData,
): Promise<ResetPasswordState> {
  const token = getStringField(formData, "token");
  const newPassword = getStringField(formData, "newPassword");
  const confirmPassword = getStringField(formData, "confirmPassword");

  if (newPassword.length < 6 || newPassword.length > 128) {
    return { error: "Le mot de passe doit contenir entre 6 et 128 caractères." };
  }
  if (newPassword !== confirmPassword) {
    return { error: "Les deux mots de passe ne sont pas identiques." };
  }

  let result: { userId: string; email: string } | null;
  try {
    const newHash = await hashPassword(newPassword);
    result = await getPrismaClient().$transaction(async (tx) => {
      const email = await findTokenEmail("password-reset", token, tx);
      if (!email) {
        return null;
      }
      const user = await tx.user.findUnique({
        where: { email },
        select: { id: true, isActive: true, emailVerified: true },
      });
      // Le lien est invalidé dans tous les cas, même si le compte a disparu.
      await deleteTokens("password-reset", email, tx);
      if (!user?.isActive) {
        return null;
      }

      await tx.user.update({
        where: { id: user.id },
        // Ouvrir le lien prouve l’accès à la boîte e-mail : l’adresse est confirmée.
        data: { passwordHash: newHash, emailVerified: user.emailVerified ?? new Date() },
        select: { id: true },
      });
      await tx.session.deleteMany({ where: { userId: user.id } });
      await tx.auditLog.create({
        data: {
          actorId: user.id,
          action: "user.password_reset",
          targetType: "User",
          targetId: user.id,
        },
      });
      return { userId: user.id, email };
    });
  } catch (error) {
    reportError("update", error);
    return { error: UNAVAILABLE };
  }

  if (!result) {
    return {
      error: "Ce lien n’est plus valable. Demandez un nouveau lien de réinitialisation.",
    };
  }

  try {
    await clearLoginFailures(result.email);
  } catch (error) {
    reportError("throttle clear", error);
  }

  try {
    await createSession(result.userId);
  } catch (error) {
    reportError("session", error);
    redirect("/connexion");
  }

  redirect("/espace?motdepasse=reinitialise");
}
