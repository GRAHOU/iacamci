"use client";

import { useActionState } from "react";
import { grantAdmin, type GrantAdminState } from "@/app/actions/team";

const initialState: GrantAdminState = {};

export default function GrantAdminForm() {
  const [state, formAction, pending] = useActionState(grantAdmin, initialState);

  return (
    <form className="auth-form grant-admin-form" action={formAction}>
      <label htmlFor="grant-email">
        Adresse e-mail du compte
        <input
          autoCapitalize="none"
          autoComplete="off"
          defaultValue={state.email}
          id="grant-email"
          maxLength={254}
          name="email"
          required
          spellCheck={false}
          type="email"
        />
        <span className="auth-hint">
          La personne doit déjà avoir créé son compte sur le site. Elle aura accès à toute
          l’administration, y compris aux données des membres.
        </span>
      </label>
      {state.error && (
        <p className="auth-error" role="alert">
          {state.error}
        </p>
      )}
      <button className="button button-primary" disabled={pending} type="submit">
        {pending ? "Ajout…" : "Donner l’accès administrateur"}
      </button>
    </form>
  );
}
