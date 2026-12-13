"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState } from "react";
import { login, register, type AuthFormState } from "@/app/actions/auth";
import AppShell from "@/components/app-shell";
import { photos } from "@/lib/photos";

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
    <AppShell width="wide">
      <div className="auth-layout">
        <figure className="auth-visual">
          <Image src={photos.coding.src} alt={photos.coding.alt} fill unoptimized sizes="(max-width: 860px) 100vw, 580px" priority />
          <figcaption>
            <strong>{isRegistration ? "Apprenez l’IA en la pratiquant." : "Content de vous revoir."}</strong>
            <span>Formation, projets et communauté, depuis Yamoussoukro.</span>
          </figcaption>
        </figure>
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
                minLength={isRegistration ? 6 : undefined}
                name="password"
                required
                type="password"
              />
              {isRegistration ? (
                <span className="auth-hint">6 caractères minimum.</span>
              ) : (
                <Link className="auth-hint auth-forgot" href="/mot-de-passe-oublie">
                  Mot de passe oublié ?
                </Link>
              )}
            </label>
            {state.error && (
              <p className="auth-error" role="alert">
                {state.error}
              </p>
            )}
            <button className="button button-primary button-large" disabled={pending} type="submit">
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
              Un e-mail vous sera envoyé pour confirmer votre adresse. Voir notre{" "}
              <Link href="/confidentialite">politique de confidentialité</Link>.
            </p>
          )}
        </section>
      </div>
    </AppShell>
  );
}
