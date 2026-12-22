"use client";

import Link from "next/link";
import { useActionState } from "react";
import { submitContactMessage, type ContactFormState } from "@/app/actions/contact";

type ContactFormProps = {
  subjects: readonly { value: string; label: string }[];
  limits: {
    name: number;
    email: number;
    messageMin: number;
    messageMax: number;
  };
};

const initialState: ContactFormState = {};

export default function ContactForm({ subjects, limits }: ContactFormProps) {
  const [state, formAction, pending] = useActionState(submitContactMessage, initialState);

  if (state.success) {
    return (
      <div className="form-success" role="status">
        <span className="form-success-icon" aria-hidden="true">✓</span>
        <h3>Merci, votre message est bien envoyé.</h3>
        <p>Notre équipe le lit et vous répond par e-mail dans les meilleurs délais.</p>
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
          Nom complet
          <input
            autoComplete="name"
            defaultValue={fields?.name}
            maxLength={limits.name}
            minLength={2}
            name="name"
            required
          />
        </label>
        <label>
          Adresse e-mail
          <input
            autoComplete="email"
            defaultValue={fields?.email}
            maxLength={limits.email}
            name="email"
            required
            type="email"
          />
        </label>
      </div>
      <fieldset className="interest-options">
        <legend>Votre message concerne</legend>
        {subjects.map((subject, index) => (
          <label className="interest-option" key={subject.value}>
            <input
              defaultChecked={fields ? fields.subject === subject.value : index === 0}
              name="subject"
              required
              type="radio"
              value={subject.value}
            />
            <span>{subject.label}</span>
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
          J’accepte que mes informations soient utilisées pour répondre à mon message, selon la{" "}
          <Link href="/confidentialite">politique de confidentialité</Link>.
        </span>
      </label>
      {state.error && (
        <p className="auth-error" role="alert">
          {state.error}
        </p>
      )}
      <button className="button button-primary button-large" disabled={pending} type="submit">
        {pending ? "Envoi en cours…" : "Envoyer mon message"}
        {!pending && <span aria-hidden="true">→</span>}
      </button>
    </form>
  );
}
