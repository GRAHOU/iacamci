"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  saveCategory,
  type CategoryFormFields,
  type CategoryFormState,
} from "@/app/actions/categories";

type CategoryFormProps = {
  /** Catégorie à modifier ; absente pour une création. */
  category?: { id: string } & CategoryFormFields;
  limits: {
    nameMax: number;
    slugMax: number;
    descriptionMax: number;
    durationMax: number;
  };
};

const initialState: CategoryFormState = {};

export default function CategoryForm({ category, limits }: CategoryFormProps) {
  const [state, formAction, pending] = useActionState(saveCategory, initialState);
  const values: CategoryFormFields = state.fields ??
    category ?? {
      name: "",
      slug: "",
      description: "",
      feeXof: "0",
      durationMonths: "12",
      isActive: true,
    };

  return (
    <form className="auth-form" action={formAction}>
      {category && <input name="id" type="hidden" value={category.id} />}

      <label htmlFor="name">
        Nom de la catégorie
        <input
          defaultValue={values.name}
          id="name"
          maxLength={limits.nameMax}
          minLength={2}
          name="name"
          required
        />
        <span className="auth-hint">Par exemple : Étudiant, Professionnel, Entreprise.</span>
      </label>

      <label htmlFor="slug">
        Identifiant (facultatif)
        <input
          autoCapitalize="none"
          defaultValue={values.slug}
          id="slug"
          maxLength={limits.slugMax}
          name="slug"
          pattern="[a-z0-9]+(-[a-z0-9]+)*"
          spellCheck={false}
        />
        <span className="auth-hint">
          Lettres minuscules sans accent, chiffres et tirets. Laissé vide, il est déduit du nom.
        </span>
      </label>

      <label htmlFor="description">
        Description (facultatif)
        <textarea
          defaultValue={values.description}
          id="description"
          maxLength={limits.descriptionMax}
          name="description"
          rows={3}
        />
        <span className="auth-hint">Affichée aux candidats sur le formulaire d’adhésion.</span>
      </label>

      <div className="form-row">
        <label htmlFor="feeXof">
          Cotisation (XOF)
          <input
            defaultValue={values.feeXof}
            id="feeXof"
            inputMode="numeric"
            min={0}
            name="feeXof"
            required
            step={1}
            type="number"
          />
          <span className="auth-hint">0 pour une adhésion gratuite.</span>
        </label>

        <label htmlFor="durationMonths">
          Durée (mois)
          <input
            defaultValue={values.durationMonths}
            id="durationMonths"
            inputMode="numeric"
            max={limits.durationMax}
            min={1}
            name="durationMonths"
            required
            step={1}
            type="number"
          />
          <span className="auth-hint">Validité d’une adhésion après son activation.</span>
        </label>
      </div>

      <label className="checkbox-field" htmlFor="isActive">
        <input defaultChecked={values.isActive} id="isActive" name="isActive" type="checkbox" />
        <span>
          Ouverte aux nouvelles demandes. Une catégorie fermée reste attachée aux adhésions
          existantes mais n’apparaît plus dans le formulaire.
        </span>
      </label>

      {state.error && (
        <p className="auth-error" role="alert">
          {state.error}
        </p>
      )}

      <div className="review-actions">
        <button className="button button-primary" disabled={pending} type="submit">
          {pending
            ? "Enregistrement…"
            : category
              ? "Enregistrer les modifications"
              : "Créer la catégorie"}
        </button>
        <Link className="button button-ghost" href="/admin/categories">
          Annuler
        </Link>
      </div>
    </form>
  );
}
