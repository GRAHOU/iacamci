"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  saveTrainingSession,
  type TrainingSessionFormFields,
  type TrainingSessionFormState,
} from "@/app/actions/training";

type Option = { value: string; label: string; hint?: string };

type TrainingSessionFormProps = {
  /** Session à modifier ; absente pour une création. */
  session?: { id: string } & TrainingSessionFormFields;
  tracks: Option[];
  statuses: Option[];
  limits: {
    titleMin: number;
    titleMax: number;
    descriptionMin: number;
    descriptionMax: number;
    locationMax: number;
    capacityMax: number;
  };
};

const initialState: TrainingSessionFormState = {};

export default function TrainingSessionForm({
  session,
  tracks,
  statuses,
  limits,
}: TrainingSessionFormProps) {
  const [state, formAction, pending] = useActionState(saveTrainingSession, initialState);
  const values: TrainingSessionFormFields = state.fields ??
    session ?? {
      title: "",
      track: tracks[0]?.value ?? "",
      description: "",
      location: "Yamoussoukro",
      startsAt: "",
      endsAt: "",
      capacity: "",
      status: "DRAFT",
    };

  return (
    <form className="auth-form" action={formAction}>
      {session && <input name="id" type="hidden" value={session.id} />}

      <label htmlFor="title">
        Titre de la session
        <input
          defaultValue={values.title}
          id="title"
          maxLength={limits.titleMax}
          minLength={limits.titleMin}
          name="title"
          required
        />
        <span className="auth-hint">Par exemple : Atelier découverte de l’IA générative.</span>
      </label>

      <fieldset className="interest-options">
        <legend>Parcours</legend>
        {tracks.map((track) => (
          <label className="interest-option" key={track.value}>
            <input
              defaultChecked={values.track === track.value}
              name="track"
              required
              type="radio"
              value={track.value}
            />
            <span>{track.label}</span>
          </label>
        ))}
      </fieldset>

      <label htmlFor="description">
        Description
        <textarea
          defaultValue={values.description}
          id="description"
          maxLength={limits.descriptionMax}
          minLength={limits.descriptionMin}
          name="description"
          required
          rows={5}
        />
        <span className="auth-hint">
          Programme, public visé, matériel à prévoir. Entre {limits.descriptionMin} et{" "}
          {limits.descriptionMax} caractères.
        </span>
      </label>

      <label htmlFor="location">
        Lieu
        <input
          defaultValue={values.location}
          id="location"
          maxLength={limits.locationMax}
          minLength={2}
          name="location"
          required
        />
        <span className="auth-hint">Adresse ou « En ligne ».</span>
      </label>

      <div className="form-row">
        <label htmlFor="startsAt">
          Début
          <input defaultValue={values.startsAt} id="startsAt" name="startsAt" required type="datetime-local" />
        </label>
        <label htmlFor="endsAt">
          Fin
          <input defaultValue={values.endsAt} id="endsAt" name="endsAt" required type="datetime-local" />
        </label>
      </div>
      <p className="auth-hint form-note">Heure de Côte d’Ivoire.</p>

      <label htmlFor="capacity">
        Nombre de places (facultatif)
        <input
          defaultValue={values.capacity}
          id="capacity"
          inputMode="numeric"
          max={limits.capacityMax}
          min={1}
          name="capacity"
          step={1}
          type="number"
        />
        <span className="auth-hint">Laissé vide, les inscriptions ne sont pas limitées.</span>
      </label>

      <fieldset className="interest-options status-options">
        <legend>Statut</legend>
        {statuses.map((status) => (
          <label className="interest-option" key={status.value}>
            <input
              defaultChecked={values.status === status.value}
              name="status"
              required
              type="radio"
              value={status.value}
            />
            <span>
              {status.label}
              {status.hint && <small>{status.hint}</small>}
            </span>
          </label>
        ))}
      </fieldset>

      {state.error && (
        <p className="auth-error" role="alert">
          {state.error}
        </p>
      )}

      <div className="review-actions">
        <button className="button button-primary" disabled={pending} type="submit">
          {pending
            ? "Enregistrement…"
            : session
              ? "Enregistrer les modifications"
              : "Créer la session"}
        </button>
        <Link className="button button-ghost" href="/admin/formations">
          Annuler
        </Link>
      </div>
    </form>
  );
}
