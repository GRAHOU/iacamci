"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import {
  submitMembershipApplication,
  type MembershipFormState,
} from "@/app/actions/membership";

export type MembershipCategoryOption = {
  id: string;
  name: string;
  description: string | null;
  feeLabel: string;
  durationMonths: number;
};

type MembershipFormProps = {
  categories: MembershipCategoryOption[];
  motivationMin: number;
  motivationMax: number;
  organizationMax: number;
};

const initialState: MembershipFormState = {};

export default function MembershipForm({
  categories,
  motivationMin,
  motivationMax,
  organizationMax,
}: MembershipFormProps) {
  const [state, formAction, pending] = useActionState(
    submitMembershipApplication,
    initialState,
  );
  const [motivationLength, setMotivationLength] = useState(
    state.fields?.motivation.length ?? 0,
  );

  return (
    <form className="auth-form" action={formAction}>
      <fieldset className="category-options">
        <legend>Catégorie d’adhésion</legend>
        {categories.map((category, index) => (
          <label className="category-option" key={category.id}>
            <input
              defaultChecked={
                state.fields ? state.fields.categoryId === category.id : index === 0
              }
              name="categoryId"
              required
              type="radio"
              value={category.id}
            />
            <span className="category-option-body">
              <span className="category-option-head">
                <b>{category.name}</b>
                <span>{category.feeLabel}</span>
              </span>
              {category.description && <small>{category.description}</small>}
              <small>
                Durée : {category.durationMonths} mois
              </small>
            </span>
          </label>
        ))}
      </fieldset>

      <label htmlFor="organization">
        Établissement ou organisation (facultatif)
        <input
          autoComplete="organization"
          defaultValue={state.fields?.organization}
          id="organization"
          maxLength={organizationMax}
          name="organization"
        />
      </label>

      <label htmlFor="motivation">
        Votre motivation
        <textarea
          defaultValue={state.fields?.motivation}
          id="motivation"
          maxLength={motivationMax}
          minLength={motivationMin}
          name="motivation"
          onChange={(event) => setMotivationLength(event.target.value.length)}
          required
          rows={7}
        />
        <span className="auth-hint">
          Ce que vous souhaitez apprendre, apporter ou construire avec IA CAMP CI.{" "}
          {motivationLength}/{motivationMax} caractères, {motivationMin} minimum.
        </span>
      </label>

      <label className="checkbox-field" htmlFor="privacy">
        <input id="privacy" name="privacy" required type="checkbox" />
        <span>
          J’accepte qu’IA CAMP CI utilise ces informations pour examiner ma demande
          d’adhésion et me recontacter à ce sujet, comme décrit dans la{" "}
          <Link href="/confidentialite" target="_blank">
            politique de confidentialité
          </Link>
          .
        </span>
      </label>

      {state.error && (
        <p className="auth-error" role="alert">
          {state.error}
        </p>
      )}

      <button className="button button-primary" disabled={pending} type="submit">
        {pending ? "Envoi en cours…" : "Envoyer ma demande"}
      </button>
    </form>
  );
}
