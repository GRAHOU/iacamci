import type { Metadata } from "next";
import AuthForm from "@/components/auth-form";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Se connecter",
  description: "Connectez-vous à votre espace personnel IA CAMP CI.",
  path: "/connexion",
});

export default function ConnexionPage() {
  return (
    <AuthForm
      mode="connexion"
      title="Se connecter"
      description="Connectez-vous pour accéder à votre espace personnel."
    />
  );
}
