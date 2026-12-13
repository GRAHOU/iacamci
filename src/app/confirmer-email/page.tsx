import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import AppShell from "@/components/app-shell";
import { ConfirmEmailForm } from "@/components/email-verification-forms";
import { privatePageRobots } from "@/lib/seo";
import { findTokenEmail } from "@/lib/tokens";

export const metadata: Metadata = {
  title: "Confirmer mon adresse e-mail",
  robots: privatePageRobots,
  // Le lien contient un jeton secret : il ne doit jamais être transmis à un autre site.
  referrer: "no-referrer",
};

export default function ConfirmEmailPage(props: PageProps<"/confirmer-email">) {
  return (
    <AppShell>
      <section className="access-card" aria-labelledby="confirm-title">
        <p className="eyebrow">Votre espace IA CAMP CI</p>
        <h1 id="confirm-title">Confirmer mon adresse e-mail</h1>
        <Suspense fallback={<p className="access-description">Vérification du lien…</p>}>
          <ConfirmContent searchParams={props.searchParams} />
        </Suspense>
      </section>
    </AppShell>
  );
}

async function ConfirmContent({
  searchParams,
}: {
  searchParams: PageProps<"/confirmer-email">["searchParams"];
}) {
  const { jeton } = await searchParams;
  const token = typeof jeton === "string" ? jeton : "";
  const email =
    token && process.env.DATABASE_URL ? await findTokenEmail("email-verification", token) : null;

  if (!email) {
    return (
      <>
        <p className="auth-error" role="alert">
          Ce lien n’est plus valable : il a peut-être expiré (au bout de 48 heures) ou déjà servi.
          Connectez-vous pour recevoir un nouvel e-mail de confirmation.
        </p>
        <Link className="button button-primary access-home" href="/espace">
          Aller à mon espace
        </Link>
      </>
    );
  }

  // La confirmation se fait par un bouton, pas à l’ouverture du lien : les
  // antivirus de messagerie qui ouvrent les liens ne confirment rien à la place du membre.
  return (
    <>
      <p className="access-description">
        Cliquez sur le bouton pour confirmer que l’adresse <b>{email}</b> est bien la vôtre.
      </p>
      <ConfirmEmailForm token={token} />
    </>
  );
}
