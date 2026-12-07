import type { Metadata } from "next";
import AuthForm from "@/components/auth-form";

export const metadata: Metadata = {
  title: "Se connecter — IA CAMP CI",
  description: "Accès à l’espace personnel IA CAMP CI.",
};

export default function ConnexionPage() {
  return (
    <AuthForm
      mode="connexion"
      title="Se connecter"
      description="Connectez-vous pour accéder à votre espace personnel."
    />
  );
}
