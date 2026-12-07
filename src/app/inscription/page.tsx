import type { Metadata } from "next";
import AuthForm from "@/components/auth-form";

export const metadata: Metadata = {
  title: "Rejoindre IA CAMP CI",
  description: "Informations sur l’ouverture des comptes IA CAMP CI.",
};

export default function InscriptionPage() {
  return (
    <AuthForm
      mode="inscription"
      title="Rejoindre IA CAMP CI"
      description="Créez un compte pour accéder à votre espace IA CAMP CI."
    />
  );
}
