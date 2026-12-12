import type { Metadata } from "next";
import AuthForm from "@/components/auth-form";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Créer un compte",
  description:
    "Créez votre compte IA CAMP CI pour suivre les formations, demander votre adhésion et rejoindre la communauté.",
  path: "/inscription",
});

export default function InscriptionPage() {
  return (
    <AuthForm
      mode="inscription"
      title="Rejoindre IA CAMP CI"
      description="Créez un compte pour accéder à votre espace IA CAMP CI."
    />
  );
}
