"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login, register, type AuthFormState } from "@/app/actions/auth";

type AuthFormProps = {
  mode: "connexion" | "inscription";
  title: string;
  description: string;
};

const initialState: AuthFormState = {};

export default function AuthForm({
  mode,
  title,
  description,
}: AuthFormProps) {
  const isRegistration = mode === "inscription";
  const [state, formAction, pending] = useActionState(
    isRegistration ? register : login,
    initialState,
  );

  return (
    <main className="access-page">
      <Link className="brand access-brand" href="/" aria-label="IA CAMP CI, accueil">
        <span>IA CAMP</span> <b>CI</b>
      </Link>
      <section className="access-card" aria-labelledby="access-title">
        <p className="eyebrow">Votre espace IA CAMP CI</p>
        <h1 id="access-title">{title}</h1>
        <p className="access-description">{description}</p>
        <form className="auth-form" action={formAction}>
          {isRegistration && (
            <label htmlFor="name">
              Nom complet
              <input
                autoComplete="name"
                id="name"
                maxLength={80}
                minLength={2}
                name="name"
                required
              />
            </label>
          )}
          <label htmlFor="email">
            Adresse e-mail
            <input
              autoComplete="email"
              id="email"
              maxLength={254}
              name="email"
              required
              type="email"
            />
          </label>
          <label htmlFor="password">
            Mot de passe
            <input
              autoComplete={isRegistration ? "new-password" : "current-password"}
              id="password"
              maxLength={128}
              minLength={isRegistration ? 12 : undefined}
              name="password"
              required
              type="password"
            />
            {isRegistration && (
              <span className="auth-hint">12 caractères minimum.</span>
            )}
          </label>
          {state.error && (
            <p className="auth-error" role="alert">
              {state.error}
            </p>
          )}
          <button className="button button-primary" disabled={pending} type="submit">
            {pending
              ? "Veuillez patienter…"
              : isRegistration
                ? "Créer mon compte"
                : "Se connecter"}
          </button>
        </form>
        <p className="auth-switch">
          {isRegistration ? "Déjà inscrit ?" : "Vous n’avez pas encore de compte ?"}{" "}
          <Link href={isRegistration ? "/connexion" : "/inscription"}>
            {isRegistration ? "Se connecter" : "Créer un compte"}
          </Link>
        </p>
        {isRegistration && (
          <p className="auth-hint">
            L’inscription crée un compte d’accès et ne vaut pas adhésion officielle.
            La confirmation par courriel n’est pas encore activée. Voir notre{" "}
            <Link href="/confidentialite">politique de confidentialité</Link>.
          </p>
        )}
      </section>
      <p className="access-footnote">IA CAMP CI · Yamoussoukro, Côte d’Ivoire</p>
    </main>
  );
}
