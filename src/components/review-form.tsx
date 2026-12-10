"use client";

import { useActionState } from "react";
import { reviewApplication, type ReviewFormState } from "@/app/actions/admin";

type ReviewFormProps = {
  applicationId: string;
  decisions: { value: string; label: string; primary: boolean }[];
  noteMax: number;
};

const initialState: ReviewFormState = {};

export default function ReviewForm({ applicationId, decisions, noteMax }: ReviewFormProps) {
  const [state, formAction, pending] = useActionState(reviewApplication, initialState);

  return (
    <form className="auth-form" action={formAction}>
      <input name="applicationId" type="hidden" value={applicationId} />
      <label htmlFor="note">
        Message au candidat
        <textarea
          defaultValue={state.note}
          id="note"
          maxLength={noteMax}
          name="note"
          rows={4}
        />
        <span className="auth-hint">
          Visible dans l’espace du candidat. Obligatoire en cas de refus.
        </span>
      </label>
      {state.error && (
        <p className="auth-error" role="alert">
          {state.error}
        </p>
      )}
      <div className="review-actions">
        {decisions.map((decision) => (
          <button
            className={`button ${decision.primary ? "button-primary" : "button-secondary"}`}
            disabled={pending}
            key={decision.value}
            name="decision"
            type="submit"
            value={decision.value}
          >
            {decision.label}
          </button>
        ))}
      </div>
    </form>
  );
}
