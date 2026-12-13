"use server";

import { redirect } from "next/navigation";
import { sendVerificationLink } from "@/lib/account-emails";
import { getCurrentUser } from "@/lib/auth";
import { getPrismaClient } from "@/lib/db";
import { deleteTokens, findTokenEmail } from "@/lib/tokens";

export type ResendVerificationState = {
  error?: string;
  success?: string;
};

export type ConfirmEmailState = {
  error?: string;
  confirmed?: boolean;
};

function reportError(step: string, error: unknown) {
  const errorType = error instanceof Error ? error.name : "Unknown error";
  console.error(`Email verification ${step} failed (${errorType})`);
}

export async function resendVerificationEmail(): Promise<ResendVerificationState> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/connexion");
  }
  if (user.emailVerified) {
    return { success: "Votre adresse e-mail est déjà confirmée." };
  }

  let result;
  try {
    result = await sendVerificationLink(user);
  } catch (error) {
    reportError("resend", error);
    return { error: "Le service est momentanément indisponible. Réessayez dans quelques instants." };
  }

  switch (result) {
    case "sent":
      return {
        success: `Un e-mail de confirmation vient d’être envoyé à ${user.email}. Pensez à vérifier vos courriers indésirables.`,
      };
    case "too-many":
      return {
        error:
          "Plusieurs e-mails de confirmation vous ont déjà été envoyés. Utilisez le lien du plus récent, ou réessayez demain.",
      };
    default:
      return {
        error:
          "L’e-mail n’a pas pu être envoyé pour le moment. Réessayez plus tard ou contactez l’équipe IA CAMP CI.",
      };
  }
}

/** Confirme l’adresse liée au jeton. Pas besoin d’être connecté : le lien suffit. */
export async function confirmEmail(
  _previousState: ConfirmEmailState,
  formData: FormData,
): Promise<ConfirmEmailState> {
  const token = formData.get("token");

  let confirmed = false;
  try {
    confirmed = await getPrismaClient().$transaction(async (tx) => {
      const email = await findTokenEmail(
        "email-verification",
        typeof token === "string" ? token : "",
        tx,
      );
      if (!email) {
        return false;
      }
      await deleteTokens("email-verification", email, tx);
      const user = await tx.user.findUnique({
        where: { email },
        select: { id: true, emailVerified: true },
      });
      if (!user) {
        return false;
      }
      if (!user.emailVerified) {
        await tx.user.update({
          where: { id: user.id },
          data: { emailVerified: new Date() },
          select: { id: true },
        });
        await tx.auditLog.create({
          data: {
            actorId: user.id,
            action: "user.email_verified",
            targetType: "User",
            targetId: user.id,
          },
        });
      }
      return true;
    });
  } catch (error) {
    reportError("confirm", error);
    return { error: "Le service est momentanément indisponible. Réessayez dans quelques instants." };
  }

  if (!confirmed) {
    return {
      error:
        "Ce lien n’est plus valable. Connectez-vous pour recevoir un nouvel e-mail de confirmation.",
    };
  }

  if (await getCurrentUser()) {
    redirect("/espace?email=confirme");
  }
  return { confirmed: true };
}
