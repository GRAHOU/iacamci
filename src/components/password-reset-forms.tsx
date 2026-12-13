"use client";

import { useActionState, useState } from "react";
import {
  requestPasswordReset,
  resetPassword,
  type ForgotPasswordState,
  type ResetPasswordState,
} from "@/app/actions/password-reset";

const initialForgotState: ForgotPasswordState = {};
const initialResetState: ResetPasswordState = {};

export function ForgotPasswordForm() {
  // Changer la clé remet le formulaire à zéro pour une nouvelle demande.
  const [attempt, setAttempt] = useState(0);
  return <ForgotPasswordRequest key={attempt} onRetry={() => setAttempt((value) => value + 1)} />;
}

function ForgotPasswordRequest({ onRetry }: { onRetry: () => void }) {
  const [state, formAction, pending] = useActionState(requestPasswordReset, initialForgotState);

  if (state.sentTo) {
    return (
      <>
        <p className="auth-success" role="status">
          Si un compte existe avec l’adresse {state.sentTo}, un e-mail vient de lui être envoyé
          avec un lien pour choisir un nouveau mot de passe. Ce lien est valable une heure.
        </p>
        <p className="access-next">
          Rien reçu après quelques minutes ? Vérifiez vos courriers indésirables et l’adresse
          saisie, puis{" "}
          <button className="text-link verify-resend" onClick={onRetry} type="button">
            faites une nouvelle demande
          </button>
          .
        </p>
      </>
    );
  }

  return (
    <form className="auth-form" action={formAction}>
      <label htmlFor="email">
        Adresse e-mail du compte
        <input autoComplete="email" id="email" maxLength={254} name="email" required type="email" />
      </label>
      <div className="visually-hidden" aria-hidden="true">
        <label htmlFor="website">
          Ne pas remplir
          <input autoComplete="off" id="website" name="website" tabIndex={-1} />
        </label>
      </div>
      {state.error && (
        <p className="auth-error" role="alert">
          {state.error}
        </p>
      )}
      <button className="button button-primary button-large" disabled={pending} type="submit">
        {pending ? "Envoi en cours…" : "Recevoir un lien par e-mail"}
      </button>
    </form>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, formAction, pending] = useActionState(resetPassword, initialResetState);

  return (
    <form className="auth-form" action={formAction}>
      <input name="token" type="hidden" value={token} />
      <label htmlFor="newPassword">
        Nouveau mot de passe
        <input
          autoComplete="new-password"
          id="newPassword"
          maxLength={128}
          minLength={6}
          name="newPassword"
          required
          type="password"
        />
        <span className="auth-hint">6 caractères minimum.</span>
      </label>
      <label htmlFor="confirmPassword">
        Confirmer le nouveau mot de passe
        <input
          autoComplete="new-password"
          id="confirmPassword"
          maxLength={128}
          minLength={6}
          name="confirmPassword"
          required
          type="password"
        />
      </label>
      {state.error && (
        <p className="auth-error" role="alert">
          {state.error}
        </p>
      )}
      <button className="button button-primary button-large" disabled={pending} type="submit">
        {pending ? "Enregistrement…" : "Enregistrer le nouveau mot de passe"}
      </button>
    </form>
  );
}
