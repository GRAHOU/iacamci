"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  submitOpportunityRequest,
  type OpportunityFormState,
} from "@/app/actions/opportunities";

type OpportunityFormProps = {
  interests: { value: string; label: string }[];
  limits: {
    organization: number;
    contactName: number;
    email: number;
    phone: number;
    messageMin: number;
    messageMax: number;
  };
};

const initialState: OpportunityFormState = {};

export default function OpportunityForm({ interests, limits }: OpportunityFormProps) {
  const [state, formAction, pending] = useActionState(submitOpportunityRequest, initialState);

  if (state.success) {
    return (
      <div className="form-success" role="status">
        <span className="form-success-icon" aria-hidden="true">✓</span>
        <h3>Merci, votre demande est bien envoyée.</h3>
        <p>
          Notre équipe l’étudie et revient vers vous par e-mail dans les meilleurs délais.
        </p>
        <Link className="text-link" href="/">
          Retour à l’accueil <span aria-hidden="true">→</span>
        </Link>
      </div>
    );
  }

  const fields = state.fields;

  return (
    <form className="auth-form" action={formAction}>
      <div className="form-row">
        <label>
          Organisation
          <input
            autoComplete="organization"
            defaultValue={fields?.organization}
            maxLength={limits.organization}
            minLength={2}
            name="organization"
            required
          />
        </label>
        <label>
          Nom complet
          <input
            autoComplete="name"
            defaultValue={fields?.contactName}
            maxLength={limits.contactName}
            minLength={2}
            name="contactName"
            required
          />
        </label>
      </div>
      <div className="form-row">
        <label>
          Adresse e-mail professionnelle
          <input
            autoComplete="email"
            defaultValue={fields?.email}
            maxLength={limits.email}
            name="email"
            required
            type="email"
          />
        </label>
        <label>
          <span>
            Téléphone <small className="label-optional">(facultatif)</small>
          </span>
          <input
            autoComplete="tel"
            defaultValue={fields?.phone}
            maxLength={limits.phone}
            name="phone"
            type="tel"
          />
        </label>
      </div>
      <fieldset className="interest-options">
        <legend>Ce qui vous intéresse</legend>
        {interests.map((interest, index) => (
          <label className="interest-option" key={interest.value}>
            <input
              defaultChecked={fields ? fields.interest === interest.value : index === 0}
              name="interest"
              required
              type="radio"
              value={interest.value}
            />
            <span>{interest.label}</span>
          </label>
        ))}
      </fieldset>
      <label>
        Votre message
        <textarea
          defaultValue={fields?.message}
          maxLength={limits.messageMax}
          minLength={limits.messageMin}
          name="message"
          placeholder="Présentez votre organisation et ce que vous aimeriez construire avec IA CAMP CI."
          required
        />
        <span className="auth-hint">
          Entre {limits.messageMin} et {limits.messageMax} caractères.
        </span>
      </label>
      <div className="form-trap" aria-hidden="true">
        <label>
          Site web
          <input autoComplete="off" name="website" tabIndex={-1} />
        </label>
      </div>
      <label className="checkbox-field">
        <input name="privacy" required type="checkbox" />
        <span>
          J’accepte que mes informations soient utilisées pour répondre à ma demande, selon la{" "}
          <Link href="/confidentialite">politique de confidentialité</Link>.
        </span>
      </label>
      {state.error && (
        <p className="auth-error" role="alert">
          {state.error}
        </p>
      )}
      <button className="button button-primary button-large" disabled={pending} type="submit">
        {pending ? "Envoi en cours…" : "Envoyer ma demande"}
        {!pending && <span aria-hidden="true">→</span>}
      </button>
    </form>
  );
}
