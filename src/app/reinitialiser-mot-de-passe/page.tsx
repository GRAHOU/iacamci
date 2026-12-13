import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import AppShell from "@/components/app-shell";
import { ResetPasswordForm } from "@/components/password-reset-forms";
import { privatePageRobots } from "@/lib/seo";
import { findTokenEmail } from "@/lib/tokens";

export const metadata: Metadata = {
  title: "Nouveau mot de passe",
  robots: privatePageRobots,
  // Le lien contient un jeton secret : il ne doit jamais être transmis à un autre site.
  referrer: "no-referrer",
};

export default function ResetPasswordPage(props: PageProps<"/reinitialiser-mot-de-passe">) {
  return (
    <AppShell backHref="/connexion" backLabel="Se connecter">
      <section className="access-card" aria-labelledby="reset-title">
        <p className="eyebrow">Votre espace IA CAMP CI</p>
        <h1 id="reset-title">Nouveau mot de passe</h1>
        <Suspense fallback={<p className="access-description">Vérification du lien…</p>}>
          <ResetContent searchParams={props.searchParams} />
        </Suspense>
      </section>
    </AppShell>
  );
}

async function ResetContent({
  searchParams,
}: {
  searchParams: PageProps<"/reinitialiser-mot-de-passe">["searchParams"];
}) {
  const { jeton } = await searchParams;
  const token = typeof jeton === "string" ? jeton : "";
  const email = token && process.env.DATABASE_URL ? await findTokenEmail("password-reset", token) : null;

  if (!email) {
    return (
      <>
        <p className="auth-error" role="alert">
          Ce lien n’est plus valable : il a peut-être expiré (au bout d’une heure) ou déjà servi.
        </p>
        <Link className="button button-primary access-home" href="/mot-de-passe-oublie">
          Demander un nouveau lien
        </Link>
      </>
    );
  }

  return (
    <>
      <p className="access-description">
        Choisissez un nouveau mot de passe pour le compte <b>{email}</b>. Vos autres appareils
        seront déconnectés.
      </p>
      <ResetPasswordForm token={token} />
    </>
  );
}
