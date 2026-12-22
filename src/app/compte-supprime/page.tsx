import type { Metadata } from "next";
import Link from "next/link";
import AppShell from "@/components/app-shell";
import { privatePageRobots } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Compte supprimé",
  robots: privatePageRobots,
};

export default function AccountDeletedPage() {
  return (
    <AppShell>
      <section className="access-card" aria-labelledby="deleted-title">
        <p className="eyebrow">IA CAMP CI</p>
        <h1 id="deleted-title">Votre compte a été supprimé.</h1>
        <p className="access-description">
          Votre compte et les données qui y étaient liées ont été effacés, et vous avez été
          déconnecté. Merci d’avoir fait partie de la communauté IA CAMP CI.
        </p>
        <Link className="button button-primary access-home" href="/">
          Revenir à l’accueil
        </Link>
      </section>
    </AppShell>
  );
}
