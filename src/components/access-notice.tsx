import Link from "next/link";

type AccessNoticeProps = {
  title: string;
  description: string;
  kind: "connexion" | "inscription";
};

export default function AccessNotice({ title, description, kind }: AccessNoticeProps) {
  return (
    <main className="access-page">
      <Link className="brand access-brand" href="/" aria-label="IA CAMP CI, accueil">
        <span>IA CAMP</span> <b>CI</b>
      </Link>
      <section className="access-card" aria-labelledby="access-title">
        <p className="eyebrow">Votre espace IA CAMP CI</p>
        <h1 id="access-title">{title}</h1>
        <p className="access-description">{description}</p>
        <div className="access-notice" role="status">
          <span aria-hidden="true">✳</span>
          <p>Le portail sécurisé est en préparation. Aucun formulaire ne collecte vos données pour le moment.</p>
        </div>
        <p className="access-next">
          {kind === "inscription"
            ? "L’ouverture des comptes nécessitera la configuration du service d’authentification et de la vérification des adresses e-mail."
            : "La connexion, la récupération du mot de passe et la gestion des sessions seront activées avec le service d’authentification."}
        </p>
        <Link className="button button-primary access-home" href="/">Retour à l’accueil <span aria-hidden="true">→</span></Link>
      </section>
      <p className="access-footnote">IA CAMP CI · Yamoussoukro, Côte d’Ivoire</p>
    </main>
  );
}
