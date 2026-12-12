import Link from "next/link";
import AppShell from "@/components/app-shell";

export default function NotFound() {
  return (
    <AppShell width="medium">
      <section className="access-card not-found" aria-labelledby="not-found-title">
        <span className="not-found-code" aria-hidden="true">404</span>
        <h1 id="not-found-title">Cette page est introuvable.</h1>
        <p className="access-description">
          Le lien est peut-être incorrect, ou la page a été déplacée.
        </p>
        <Link className="button button-primary" href="/">
          Retour à l’accueil <span aria-hidden="true">→</span>
        </Link>
      </section>
    </AppShell>
  );
}
