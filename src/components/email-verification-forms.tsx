"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  confirmEmail,
  resendVerificationEmail,
  type ConfirmEmailState,
  type ResendVerificationState,
} from "@/app/actions/email-verification";

const initialConfirmState: ConfirmEmailState = {};
const initialResendState: ResendVerificationState = {};

export function ConfirmEmailForm({ token }: { token: string }) {
  const [state, formAction, pending] = useActionState(confirmEmail, initialConfirmState);

  if (state.confirmed) {
    return (
      <>
        <p className="auth-success" role="status">
          Votre adresse e-mail est confirmée. Merci !
        </p>
        <Link className="button button-primary access-home" href="/connexion">
          Se connecter
        </Link>
      </>
    );
  }

  return (
    <form className="auth-form" action={formAction}>
      <input name="token" type="hidden" value={token} />
      {state.error && (
        <p className="auth-error" role="alert">
          {state.error}
        </p>
      )}
      <button className="button button-primary button-large" disabled={pending} type="submit">
        {pending ? "Confirmation…" : "Confirmer mon adresse e-mail"}
      </button>
    </form>
  );
}

/** Bandeau de l’espace membre tant que l’adresse n’est pas confirmée. */
export function VerifyEmailNotice({ email }: { email: string }) {
  const [state, formAction, pending] = useActionState(resendVerificationEmail, initialResendState);

  return (
    <div className="access-notice verify-notice" role="note">
      <span aria-hidden="true">!</span>
      <div>
        <p>
          Confirmez votre adresse e-mail {email} en cliquant sur le lien que nous vous avons
          envoyé.
        </p>
        {state.success && (
          <p className="verify-feedback" role="status">
            {state.success}
          </p>
        )}
        {state.error && (
          <p className="verify-feedback" role="alert">
            {state.error}
          </p>
        )}
        {!state.success && (
          <form action={formAction}>
            <button className="text-link verify-resend" disabled={pending} type="submit">
              {pending ? "Envoi en cours…" : "Renvoyer l’e-mail de confirmation"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
