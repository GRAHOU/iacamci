"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveNewsPost, type NewsFormFields, type NewsFormState } from "@/app/actions/news";

type Option = { value: string; label: string };

type NewsFormProps = {
  /** Article à modifier ; absent pour une création. */
  post?: { id: string } & NewsFormFields;
  photos: Option[];
  limits: {
    titleMin: number;
    titleMax: number;
    slugMax: number;
    excerptMin: number;
    excerptMax: number;
    bodyMin: number;
    bodyMax: number;
  };
};

const initialState: NewsFormState = {};

export default function NewsForm({ post, photos, limits }: NewsFormProps) {
  const [state, formAction, pending] = useActionState(saveNewsPost, initialState);
  const values: NewsFormFields = state.fields ??
    post ?? { title: "", slug: "", excerpt: "", body: "", photo: "", status: "DRAFT" };

  return (
    <form className="auth-form" action={formAction}>
      {post && <input name="id" type="hidden" value={post.id} />}

      <label htmlFor="title">
        Titre
        <input
          defaultValue={values.title}
          id="title"
          maxLength={limits.titleMax}
          minLength={limits.titleMin}
          name="title"
          required
        />
      </label>

      <label htmlFor="slug">
        Adresse de l’article (facultatif)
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
          Fin de l’adresse /actualites/… : lettres minuscules sans accent, chiffres et tirets.
          Laissée vide, elle est déduite du titre.
        </span>
      </label>

      <label htmlFor="excerpt">
        Résumé
        <textarea
          defaultValue={values.excerpt}
          id="excerpt"
          maxLength={limits.excerptMax}
          minLength={limits.excerptMin}
          name="excerpt"
          required
          rows={2}
        />
        <span className="auth-hint">
          Une ou deux phrases affichées dans la liste des actualités ({limits.excerptMax} caractères
          au plus).
        </span>
      </label>

      <label htmlFor="body">
        Texte de l’article
        <textarea
          defaultValue={values.body}
          id="body"
          maxLength={limits.bodyMax}
          minLength={limits.bodyMin}
          name="body"
          required
          rows={12}
        />
        <span className="auth-hint">Laissez une ligne vide entre deux paragraphes.</span>
      </label>

      <fieldset className="interest-options">
        <legend>Photo</legend>
        <label className="interest-option">
          <input defaultChecked={!values.photo} name="photo" type="radio" value="" />
          <span>Sans photo</span>
        </label>
        {photos.map((photo) => (
          <label className="interest-option" key={photo.value}>
            <input
              defaultChecked={values.photo === photo.value}
              name="photo"
              type="radio"
              value={photo.value}
            />
            <span>{photo.label}</span>
          </label>
        ))}
      </fieldset>

      <fieldset className="interest-options">
        <legend>Statut</legend>
        <label className="interest-option">
          <input defaultChecked={values.status !== "PUBLISHED"} name="status" type="radio" value="DRAFT" />
          <span>Brouillon (invisible sur le site)</span>
        </label>
        <label className="interest-option">
          <input defaultChecked={values.status === "PUBLISHED"} name="status" type="radio" value="PUBLISHED" />
          <span>Publié sur le site</span>
        </label>
      </fieldset>

      {state.error && (
        <p className="auth-error" role="alert">
          {state.error}
        </p>
      )}

      <div className="review-actions">
        <button className="button button-primary" disabled={pending} type="submit">
          {pending ? "Enregistrement…" : post ? "Enregistrer les modifications" : "Créer l’article"}
        </button>
        <Link className="button button-ghost" href="/admin/actualites">
          Annuler
        </Link>
      </div>
    </form>
  );
}
