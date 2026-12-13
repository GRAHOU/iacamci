import type { Metadata } from "next";
import Link from "next/link";
import AppShell from "@/components/app-shell";
import { ForgotPasswordForm } from "@/components/password-reset-forms";
import { privatePageRobots } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Mot de passe oublié",
  description: "Recevez un lien pour choisir un nouveau mot de passe IA CAMP CI.",
  robots: privatePageRobots,
};

export default function ForgotPasswordPage() {
  return (
    <AppShell backHref="/connexion" backLabel="Se connecter">
      <section className="access-card" aria-labelledby="forgot-title">
        <p className="eyebrow">Votre espace IA CAMP CI</p>
        <h1 id="forgot-title">Mot de passe oublié</h1>
        <p className="access-description">
          Indiquez l’adresse e-mail de votre compte. Nous vous enverrons un lien pour choisir un
          nouveau mot de passe.
        </p>
        <ForgotPasswordForm />
        <p className="auth-switch">
          Vous vous en souvenez ? <Link href="/connexion">Se connecter</Link>
        </p>
      </section>
    </AppShell>
  );
}
