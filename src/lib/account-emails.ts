import "server-only";

import { sendEmailVerificationEmail, sendPasswordResetEmail } from "@/lib/email";
import { absoluteUrl } from "@/lib/seo";
import { createToken, tokenLifetimeHours } from "@/lib/tokens";

export type LinkResult = "sent" | "too-many" | "failed";

type Recipient = { email: string; name: string };

/** Crée un lien de confirmation d’adresse et l’envoie par e-mail. */
export async function sendVerificationLink(user: Recipient): Promise<LinkResult> {
  const token = await createToken("email-verification", user.email);
  if (!token) {
    return "too-many";
  }
  const sent = await sendEmailVerificationEmail({
    to: user.email,
    name: user.name,
    url: absoluteUrl(`/confirmer-email?jeton=${token}`),
    hours: tokenLifetimeHours("email-verification"),
  });
  return sent ? "sent" : "failed";
}

/** Crée un lien de réinitialisation du mot de passe et l’envoie par e-mail. */
export async function sendPasswordResetLink(user: Recipient): Promise<LinkResult> {
  const token = await createToken("password-reset", user.email);
  if (!token) {
    return "too-many";
  }
  const sent = await sendPasswordResetEmail({
    to: user.email,
    name: user.name,
    url: absoluteUrl(`/reinitialiser-mot-de-passe?jeton=${token}`),
    hours: tokenLifetimeHours("password-reset"),
  });
  return sent ? "sent" : "failed";
}
