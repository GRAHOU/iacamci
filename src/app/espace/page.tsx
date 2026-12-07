import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { logout } from "@/app/actions/auth";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Mon espace — IA CAMP CI",
};

export default function EspacePage() {
  return (
    <Suspense
      fallback={
        <main className="access-page">
          <section className="access-card">
            <p className="access-description">Chargement de votre espace…</p>
          </section>
        </main>
      }
    >
      <SessionContent />
    </Suspense>
  );
}

async function SessionContent() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/connexion");
  }

  return (
    <main className="access-page">
      <Link className="brand access-brand" href="/" aria-label="IA CAMP CI, accueil">
        <span>IA CAMP</span> <b>CI</b>
      </Link>
      <section className="access-card" aria-labelledby="space-title">
        <p className="eyebrow">Votre espace IA CAMP CI</p>
        <h1 id="space-title">Bienvenue, {user.name}</h1>
        <p className="access-description">
          Vous êtes connecté avec l’adresse {user.email}.
        </p>
        <form action={logout}>
          <button className="button button-primary access-home" type="submit">
            Se déconnecter
          </button>
        </form>
      </section>
      <p className="access-footnote">IA CAMP CI · Yamoussoukro, Côte d’Ivoire</p>
    </main>
  );
}
