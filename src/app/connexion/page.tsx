import type { Metadata } from "next";
import AccessNotice from "@/components/access-notice";

export const metadata: Metadata = {
  title: "Se connecter — IA CAMP CI",
  description: "Accès à l’espace personnel IA CAMP CI.",
};

export default function ConnexionPage() {
  return (
    <AccessNotice
      kind="connexion"
      title="Se connecter"
      description="Votre espace personnel réunira vos formations, vos projets et vos opportunités."
    />
  );
}
