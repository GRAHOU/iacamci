import type { Metadata } from "next";
import AccessNotice from "@/components/access-notice";

export const metadata: Metadata = {
  title: "Rejoindre IA CAMP CI",
  description: "Informations sur l’ouverture des comptes IA CAMP CI.",
};

export default function InscriptionPage() {
  return (
    <AccessNotice
      kind="inscription"
      title="Rejoindre IA CAMP CI"
      description="Créer un compte ne vaut pas adhésion officielle. Les demandes d’adhésion seront examinées séparément par l’administration."
    />
  );
}
