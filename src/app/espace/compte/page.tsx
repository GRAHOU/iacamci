import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { DeleteAccountForm, PasswordForm, ProfileForm } from "@/components/account-forms";
import AppShell from "@/components/app-shell";
import { getCurrentUser } from "@/lib/auth";
import { getPrismaClient } from "@/lib/db";
import { formatDate } from "@/lib/membership";
import { privatePageRobots } from "@/lib/seo";
import { CONTACT_EMAIL } from "@/lib/site-info";

export const metadata: Metadata = {
  title: "Mon compte",
  robots: privatePageRobots,
};

export default function AccountPage() {
  return (
    <AppShell backHref="/espace" backLabel="Mon espace" width="medium">
      <Suspense
        fallback={
          <section className="access-card">
            <p className="access-description">Chargement de votre compte…</p>
          </section>
        }
      >
        <AccountContent />
      </Suspense>
    </AppShell>
  );
}

async function AccountContent() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/connexion");
  }

  const profile = await getPrismaClient().user.findUnique({
    where: { id: user.id },
    select: { name: true, email: true, phone: true, createdAt: true },
  });
  if (!profile) {
    redirect("/connexion");
  }

  return (
    <section className="access-card" aria-labelledby="account-title">
      <p className="eyebrow">Votre espace IA CAMP CI</p>
      <h1 id="account-title">Mon compte</h1>
      <p className="access-description">
        Compte créé le {formatDate(profile.createdAt)} avec l’adresse <b>{profile.email}</b>.{" "}
        {CONTACT_EMAIL ? (
          <>
            Pour changer d’adresse e-mail, écrivez à{" "}
            <a className="text-link" href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>
            .
          </>
        ) : (
          "Pour changer d’adresse e-mail, contactez l’équipe IA CAMP CI."
        )}
      </p>

      <section className="space-panel" aria-labelledby="profile-heading">
        <h2 id="profile-heading">Mes informations</h2>
        <ProfileForm name={profile.name} phone={profile.phone ?? ""} />
      </section>

      <section className="space-panel" aria-labelledby="password-heading">
        <h2 id="password-heading">Mot de passe</h2>
        <p className="access-next">
          Après le changement, vous restez connecté ici et vos autres appareils sont déconnectés.
        </p>
        <PasswordForm />
      </section>

      <section className="space-panel danger-panel" aria-labelledby="delete-heading">
        <h2 id="delete-heading">Supprimer mon compte</h2>
        <p className="access-next">
          Votre compte, vos demandes d’adhésion, votre adhésion et vos inscriptions aux sessions
          seront supprimés tout de suite. Cette action est définitive : vous ne pourrez plus vous
          connecter et devrez créer un nouveau compte pour revenir.
        </p>
        <details className="danger-details">
          <summary>Je veux supprimer mon compte</summary>
          <DeleteAccountForm />
        </details>
      </section>
    </section>
  );
}
