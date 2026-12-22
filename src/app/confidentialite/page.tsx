import type { Metadata } from "next";
import AppShell from "@/components/app-shell";
import { pageMetadata } from "@/lib/seo";
import { CONTACT_EMAIL, PRIVACY_POLICY_UPDATED_AT } from "@/lib/site-info";

export const metadata: Metadata = pageMetadata({
  title: "Confidentialité",
  description:
    "Quelles données IA CAMP CI collecte, pourquoi, combien de temps elles sont conservées et comment exercer vos droits.",
  path: "/confidentialite",
});

function Contact() {
  return CONTACT_EMAIL ? (
    <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
  ) : (
    <>l’adresse de contact d’IA CAMP CI, qui sera publiée sur cette page</>
  );
}

export default function ConfidentialitePage() {
  return (
    <AppShell width="medium">
      <article className="legal-card" aria-labelledby="privacy-title">
        <p className="eyebrow">Protection des données</p>
        <h1 id="privacy-title">Politique de confidentialité</h1>
        <p className="legal-updated">Dernière mise à jour : {PRIVACY_POLICY_UPDATED_AT}</p>

        <p className="legal-lead">
          Cette page explique quelles informations IA CAMP CI collecte sur ce site, à quoi
          elles servent, qui peut y accéder, combien de temps elles sont conservées et
          comment vous pouvez exercer vos droits.
        </p>

        <nav className="legal-toc" aria-label="Sommaire">
          <ol>
            <li><a href="#responsable">Responsable du traitement</a></li>
            <li><a href="#donnees">Données collectées</a></li>
            <li><a href="#finalites">Pourquoi nous les utilisons</a></li>
            <li><a href="#acces">Qui y a accès</a></li>
            <li><a href="#conservation">Durée de conservation</a></li>
            <li><a href="#cookies">Cookies</a></li>
            <li><a href="#securite">Sécurité</a></li>
            <li><a href="#droits">Vos droits</a></li>
            <li><a href="#modifications">Modifications</a></li>
          </ol>
        </nav>

        <section id="responsable">
          <h2>1. Responsable du traitement</h2>
          <p>
            Les données sont traitées par IA CAMP CI, basé à Yamoussoukro, Côte d’Ivoire.
            Pour toute question sur vos données, écrivez à <Contact />.
          </p>
          <p>
            Ce traitement est encadré par la loi ivoirienne n° 2013-450 du 19 juin 2013
            relative à la protection des données à caractère personnel.
          </p>
        </section>

        <section id="donnees">
          <h2>2. Données collectées</h2>
          <h3>Quand vous créez un compte</h3>
          <ul>
            <li>votre nom et votre adresse e-mail ;</li>
            <li>
              votre mot de passe, enregistré uniquement sous une forme chiffrée
              irréversible : personne, pas même l’équipe, ne peut le lire ;
            </li>
            <li>la date de création du compte et, une fois confirmée, la date de confirmation de votre adresse e-mail ;</li>
            <li>
              lorsque vous demandez un e-mail de confirmation ou de réinitialisation du mot
              de passe : une empreinte chiffrée du lien envoyé et sa date d’expiration (une
              heure pour un mot de passe, 48 heures pour une confirmation). Elle est
              supprimée dès que le lien sert ou expire.
            </li>
          </ul>
          <h3>Quand vous demandez une adhésion</h3>
          <ul>
            <li>la catégorie d’adhésion choisie ;</li>
            <li>votre établissement ou organisation, si vous l’indiquez ;</li>
            <li>le texte de votre motivation ;</li>
            <li>la date à laquelle vous avez donné votre accord ;</li>
            <li>
              le suivi de la demande : statut, date et auteur de chaque décision, message
              éventuel de l’équipe.
            </li>
          </ul>
          <h3>Quand votre adhésion est acceptée</h3>
          <ul>
            <li>la catégorie, le montant de la cotisation et les dates de validité ;</li>
            <li>
              les informations de paiement de la cotisation, lorsque le paiement sera
              disponible : montant, moyen de paiement, référence et statut. Le site ne
              collecte ni numéro de carte bancaire ni code de paiement mobile.
            </li>
          </ul>
          <h3>Quand vous manifestez votre intérêt (page Opportunités)</h3>
          <ul>
            <li>le nom de votre organisation, votre nom et votre adresse e-mail ;</li>
            <li>votre numéro de téléphone, si vous l’indiquez ;</li>
            <li>le type d’opportunité qui vous intéresse et votre message ;</li>
            <li>la date à laquelle vous avez donné votre accord ;</li>
            <li>le suivi de la demande par l’équipe : statut, date et auteur.</li>
          </ul>
          <h3>Quand vous nous écrivez (page Contact)</h3>
          <ul>
            <li>votre nom et votre adresse e-mail ;</li>
            <li>le sujet et le texte de votre message ;</li>
            <li>la date à laquelle vous avez donné votre accord ;</li>
            <li>le suivi du message par l’équipe : statut, date et auteur.</li>
          </ul>
          <h3>Quand vous vous inscrivez à une session de formation</h3>
          <ul>
            <li>la session choisie et la date de votre inscription ou de son annulation.</li>
          </ul>
          <h3>Pendant votre navigation</h3>
          <ul>
            <li>un cookie de session lorsque vous êtes connecté (voir la section Cookies) ;</li>
            <li>
              les informations techniques que tout site web reçoit (adresse IP, type de
              navigateur), utilisées par notre hébergeur pour faire fonctionner et
              sécuriser le site ;
            </li>
            <li>
              en cas d’échec de connexion : l’adresse e-mail saisie, la date et une
              empreinte chiffrée de votre adresse IP (l’adresse elle-même n’est pas
              enregistrée), pour bloquer les essais répétés de mots de passe.
            </li>
          </ul>
          <p>
            Le site n’utilise aucun outil de mesure d’audience, de publicité ou de suivi.
          </p>
        </section>

        <section id="finalites">
          <h2>3. Pourquoi nous les utilisons</h2>
          <ul>
            <li>créer et sécuriser votre compte, et vous permettre de vous connecter ;</li>
            <li>examiner votre demande d’adhésion et vous informer de la décision ;</li>
            <li>gérer votre adhésion et le suivi de votre cotisation ;</li>
            <li>
              répondre aux organisations qui manifestent leur intérêt et organiser une
              éventuelle collaboration ;
            </li>
            <li>répondre aux messages envoyés depuis la page Contact ;</li>
            <li>
              organiser les sessions de formation : places disponibles, liste des inscrits
              et contact des participants ;
            </li>
            <li>
              garder une trace des décisions prises par l’équipe (journal d’audit), pour
              pouvoir les vérifier et éviter les erreurs ou les abus.
            </li>
          </ul>
          <p>
            Vos données ne sont jamais vendues ni utilisées à des fins publicitaires.
          </p>
        </section>

        <section id="acces">
          <h2>4. Qui y a accès</h2>
          <ul>
            <li>
              <b>L’équipe IA CAMP CI habilitée</b> : seuls les administrateurs peuvent
              consulter les demandes d’adhésion, les demandes des organisations, les
              messages de contact, les inscrits aux sessions et les décisions. Ils peuvent
              exporter ces listes dans un fichier tableur pour organiser leur travail ;
              chaque export est enregistré dans le journal d’audit.
            </li>
            <li>
              <b>Nos prestataires techniques</b>, qui hébergent le site (Vercel) et sa
              base de données (Supabase). Ils traitent les données uniquement pour nous
              fournir leur service. Leurs serveurs peuvent être situés hors de Côte
              d’Ivoire.
            </li>
            <li>
              <b>Resend</b>, notre service d’envoi d’e-mails : lorsqu’une demande d’adhésion,
              une demande d’entreprise ou un message de contact est envoyé, ses informations
              sont transmises par e-mail à l’équipe IA CAMP CI via ce service. Il reçoit aussi votre nom et votre adresse
              e-mail pour vous envoyer les e-mails liés à votre compte (confirmation
              d’adresse, réinitialisation du mot de passe).
            </li>
            <li>
              <b>Unsplash</b>, qui fournit certaines photos du site : votre
              navigateur les charge directement depuis ses serveurs, ce qui lui transmet
              votre adresse IP.
            </li>
          </ul>
          <p>
            Nous ne communiquons pas vos données à d’autres tiers, sauf obligation légale.
          </p>
        </section>

        <section id="conservation">
          <h2>5. Durée de conservation</h2>
          <ul>
            <li>
              <b>Compte</b> : tant que votre compte existe. Vous pouvez le supprimer vous-même à
              tout moment depuis <b>Mon espace → Mon compte</b> : votre compte, vos demandes
              d’adhésion, votre adhésion et vos inscriptions aux sessions sont alors effacés
              immédiatement. Le journal d’audit garde seulement la trace de la suppression, sans
              votre nom ni votre adresse.
            </li>
            <li><b>Session de connexion</b> : 7 jours au maximum, ou jusqu’à la déconnexion.</li>
            <li>
              <b>Tentatives de connexion échouées</b> : 24 heures au maximum, et effacées
              dès que vous vous connectez avec succès.
            </li>
            <li>
              <b>Demande d’adhésion non retenue</b> : 12 mois après la décision, pour
              pouvoir répondre à vos questions.
            </li>
            <li>
              <b>Adhésion et cotisations</b> : pendant toute la durée de l’adhésion, puis
              3 ans après sa fin.
            </li>
            <li>
              <b>Demande envoyée depuis la page Opportunités</b> : 2 ans après le dernier
              échange, sauf si une collaboration est engagée.
            </li>
            <li>
              <b>Message envoyé depuis la page Contact</b> : 12 mois après la réponse.
            </li>
            <li>
              <b>Inscription à une session de formation</b> : 2 ans après la session.
            </li>
            <li><b>Journal d’audit</b> : 3 ans.</li>
          </ul>
        </section>

        <section id="cookies">
          <h2>6. Cookies</h2>
          <p>
            Le site dépose un seul cookie, <code>iacamci_session</code>, uniquement quand
            vous vous connectez. Il sert à vous garder connecté, expire au bout de 7 jours
            et disparaît à la déconnexion. Il est indispensable au fonctionnement de
            l’espace membre : c’est pourquoi aucun bandeau ne vous demande votre accord.
          </p>
          <p>Le site ne dépose aucun cookie publicitaire ni de mesure d’audience.</p>
        </section>

        <section id="securite">
          <h2>7. Sécurité</h2>
          <p>
            Les échanges avec le site sont chiffrés (HTTPS). Les mots de passe sont
            chiffrés de manière irréversible, le cookie de session n’est pas lisible par
            les scripts de la page, et l’accès aux données d’administration est vérifié à
            chaque action. Après plusieurs échecs de connexion, les nouvelles tentatives
            sont temporairement bloquées pour protéger les comptes.
          </p>
        </section>

        <section id="droits">
          <h2>8. Vos droits</h2>
          <p>Vous pouvez à tout moment :</p>
          <ul>
            <li>savoir quelles données nous détenons sur vous et en obtenir une copie ;</li>
            <li>faire corriger des informations inexactes ;</li>
            <li>
              supprimer votre compte et vos données, directement depuis Mon compte ou en nous
              écrivant ;
            </li>
            <li>vous opposer à un traitement ou retirer votre accord.</li>
          </ul>
          <p>
            Pour exercer ces droits, écrivez à <Contact />, depuis l’adresse e-mail de
            votre compte. Nous répondons dans un délai d’un mois.
          </p>
          <p>
            Si vous estimez que vos droits ne sont pas respectés, vous pouvez saisir
            l’Autorité de Régulation des Télécommunications/TIC de Côte d’Ivoire (ARTCI),
            chargée de la protection des données personnelles.
          </p>
        </section>

        <section id="modifications">
          <h2>9. Modifications</h2>
          <p>
            Cette politique peut évoluer, par exemple quand de nouveaux services sont
            ajoutés au site. La date de dernière mise à jour figure en haut de la page.
          </p>
        </section>
      </article>
    </AppShell>
  );
}
