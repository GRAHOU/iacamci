"use client";

import { useActionState } from "react";
import {
  changePassword,
  updateProfile,
  type PasswordFormState,
  type ProfileFormState,
} from "@/app/actions/account";

const initialProfileState: ProfileFormState = {};
const initialPasswordState: PasswordFormState = {};

export function ProfileForm({ name, phone }: { name: string; phone: string }) {
  const [state, formAction, pending] = useActionState(updateProfile, initialProfileState);
  const values = state.fields ?? { name, phone };

  return (
    <form className="auth-form" action={formAction}>
      <label htmlFor="name">
        Nom complet
        <input
          autoComplete="name"
          defaultValue={values.name}
          id="name"
          maxLength={80}
          minLength={2}
          name="name"
          required
        />
      </label>
      <label htmlFor="phone">
        Téléphone (facultatif)
        <input
          autoComplete="tel"
          defaultValue={values.phone}
          id="phone"
          inputMode="tel"
          maxLength={30}
          name="phone"
          type="tel"
        />
        <span className="auth-hint">Par exemple : +225 07 00 00 00 00.</span>
      </label>
      {state.error && (
        <p className="auth-error" role="alert">
          {state.error}
        </p>
      )}
      {state.success && !pending && (
        <p className="auth-success" role="status">
          {state.success}
        </p>
      )}
      <button className="button button-primary" disabled={pending} type="submit">
        {pending ? "Enregistrement…" : "Enregistrer mes informations"}
      </button>
    </form>
  );
}

export function PasswordForm() {
  const [state, formAction, pending] = useActionState(changePassword, initialPasswordState);

  return (
    <form className="auth-form" action={formAction}>
      <label htmlFor="currentPassword">
        Mot de passe actuel
        <input
          autoComplete="current-password"
          id="currentPassword"
          maxLength={128}
          name="currentPassword"
          required
          type="password"
        />
      </label>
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
      {state.success && !pending && (
        <p className="auth-success" role="status">
          {state.success}
        </p>
      )}
      <button className="button button-primary" disabled={pending} type="submit">
        {pending ? "Modification…" : "Changer mon mot de passe"}
      </button>
    </form>
  );
}
