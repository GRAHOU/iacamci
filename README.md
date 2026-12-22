# IA CAMP CI

Première base du site officiel IA CAMP CI : application Next.js 16, React, TypeScript et Tailwind CSS. La langue initiale est le français.

## Démarrage local

Depuis ce dossier, installer les dépendances puis lancer le serveur de développement :

```sh
npm install
npm run dev
```

Ouvrir http://localhost:3000.

## Commandes de vérification

```sh
npm run lint
npm run typecheck
npm run build
```

## État actuel

- Accueil responsive avec l’identité visuelle, les pôles, Academy, BUILD, opportunités et communauté.
- PostgreSQL/Supabase préparé avec Prisma 7 et un pool adapté aux fonctions serverless Vercel.
- Modèles de base pour comptes, rôles, demandes d’adhésion, adhésions, paiements et journal d’audit.
- Connexion et création de compte par e-mail/mot de passe, avec mots de passe hachés et sessions sécurisées en base.
- Migration SQL initiale appliquée à Supabase.
- Demande d’adhésion depuis l’espace membre (`/espace/adhesion`) avec suivi du statut.
- Administration (`/admin`) : tableau de bord avec les chiffres clés ; demandes d’adhésion (`/admin/adhesions`) : filtrage par statut, mise en examen, mise en attente, acceptation ou refus avec message au candidat, journal d’audit ; membres (`/admin/membres`) : liste filtrable par statut d’adhésion et recherche par nom, e-mail ou téléphone ; catégories (`/admin/categories`) : création, modification, ouverture et fermeture des catégories d’adhésion.
- Mot de passe oublié (`/mot-de-passe-oublie`) : lien de réinitialisation envoyé par e-mail, valable une heure et à usage unique ; confirmation de l’adresse e-mail à l’inscription (lien valable 48 heures, bandeau et bouton « Renvoyer » dans l’espace membre, statut visible par l’administration). En développement sans `RESEND_API_KEY`, ces liens s’affichent dans le terminal du serveur au lieu d’être envoyés.
- Mon compte (`/espace/compte`) : modification du nom et du téléphone, changement du mot de passe (les autres appareils sont déconnectés).
- Sessions de formation : l’administration (`/admin/formations`) crée les sessions (parcours, dates, lieu, nombre de places, brouillon / publiée / annulée) et voit la liste des inscrits ; les sessions publiées s’affichent sur `/formations` et sur l’accueil ; les membres connectés s’inscrivent ou se désinscrivent depuis `/espace/formations` tant que la session n’a pas commencé.
- Actualités : l’administration (`/admin/actualites`) écrit des articles (texte brut, photo choisie parmi celles du site, brouillon ou publié) ; ils s’affichent sur `/actualites`, `/actualites/<adresse>` et, pour les trois derniers, sur l’accueil.
- Contact (`/contact`) : formulaire protégé contre les robots (champ piège, 3 messages par adresse et par 24 h) ; les messages arrivent dans `/admin/messages` et par e-mail à l’équipe si Resend est configuré.
- Équipe (`/admin/equipe`) : liste des administrateurs, ajout d’un administrateur par l’adresse e-mail de son compte, retrait de l’accès (on ne peut pas retirer son propre accès ; le rôle super administrateur ne se gère pas depuis le site). La commande `npm run admin:grant` reste disponible pour le tout premier administrateur.
- Suppression du compte depuis Mon compte (mot de passe + mot « SUPPRIMER ») : le compte, les demandes, l’adhésion, les inscriptions et les sessions de connexion sont effacés. Un administrateur doit d’abord se faire retirer son accès ; un compte avec des cotisations enregistrées se supprime sur demande à l’équipe.
- Carte de membre (`/espace/carte`) pour les adhésions actives : nom, catégorie, numéro de membre, dates de validité ; imprimable au format carte bancaire ou enregistrable en PDF.
- Export CSV (pour Excel, séparateur « ; ») des membres, des demandes d’adhésion et des inscrits d’une session, avec les filtres affichés ; chaque export est inscrit au journal d’audit.
- Workflow GitHub Actions ajouté pour vérifier lint, types et build.
- Aucun compte, paiement ou contenu fictif n’est enregistré ou présenté comme opérationnel.

## Démo locale

Pour essayer le site sans toucher à Supabase, une démo tourne sur une petite base PostgreSQL lancée par Prisma sur ce PC (aucun mot de passe à fournir) :

```sh
npm run demo:setup   # démarre la base de démo, la vide et la remplit
npm run demo         # lance le site sur http://localhost:3000 avec cette base
npm run demo:stop    # arrête la base de démo
```

La démo contient un compte administrateur, un compte membre (avec une adhésion Étudiant active, pour voir la carte de membre), trois catégories d’exemple, cinq demandes fictives (une par statut), trois sessions de formation (dont une en brouillon), trois actualités (dont une en brouillon) et deux messages de contact. Les identifiants des comptes de démo sont en haut de `scripts/demo.mjs`. Relancer `npm run demo:setup` remet la démo à zéro. Le script refuse toute base qui n’est pas locale.

## Adhésions et administration

Les adhésions restent fermées tant qu’aucune catégorie active n’existe. Pour les ouvrir, aller dans **Administration → Catégories** (`/admin/categories`) et créer une catégorie (nom, tarif en XOF, durée en mois). Changer le tarif ou la durée d’une catégorie ne modifie pas les adhésions déjà acceptées. Une catégorie à 0 XOF crée une adhésion active dès l’acceptation; sinon l’adhésion attend le paiement, qui n’est pas encore géré sur le site.

Pour donner l’accès à `/admin`, créer d’abord le compte sur le site, puis lancer depuis ce dossier :

```sh
npm run admin:grant -- adresse@exemple.com
```

Un administrateur ne peut pas examiner sa propre demande d’adhésion.

Les pages publiques (Formations, Actualités, accueil) gardent en cache les sessions et les articles une heure au plus ; chaque modification faite dans l’administration, et chaque inscription, les met à jour immédiatement. Les dates des sessions sont saisies à l’heure de Côte d’Ivoire (UTC).

**Mise à jour de la base de données requise** : cette version ajoute la migration `20261222120000_sessions_contact_news` (tables des sessions, inscriptions, messages de contact et actualités). L’appliquer à Supabase avec `npm run db:deploy` avant ou juste après le déploiement. Tant qu’elle n’est pas appliquée, les pages publiques restent en ligne (sans sessions ni actualités) mais l’administration de ces sections et le formulaire de contact affichent une erreur.

## Où trouver les fichiers de base de données ?

Dans l’explorateur VS Code, ouvrir le dossier `ia cam ci`, puis le dossier `prisma` :

- `prisma/schema.prisma` : tables, relations et statuts.
- `prisma/migrations/20261207120000_init/migration.sql` : création SQL initiale.
- `prisma.config.ts` : configuration de Prisma.
- `src/lib/db.ts` : client PostgreSQL réservé au serveur.
- `.env.example` : nom de la variable requise, sans mot de passe réel.

## Supabase

1. Créer un projet Supabase et ouvrir **Connect** pour obtenir les chaînes PostgreSQL.
2. Ouvrir le fichier local `.env` à la racine de ce projet. S’il manque, copier `.env.example` vers `.env`.
3. Mettre l’URL **Transaction pooler** de Supabase dans `DATABASE_URL`. Elle sert au site sur Vercel; garder `pgbouncer=true` et `sslmode=require`.
4. Mettre l’URL **Direct connection** dans `DIRECT_URL` pour les migrations. Si votre réseau ne supporte pas IPv6, choisir **Session pooler** dans Supabase pour `DIRECT_URL`.
5. Depuis un terminal ouvert dans ce dossier, lancer `npm run db:validate`, puis `npm run db:deploy` pour appliquer la migration initiale. En développement, `npm run db:migrate` crée une nouvelle migration.
6. Utiliser `npm run db:studio` pour examiner les tables.

Remplacer tous les exemples par les valeurs données dans le tableau de bord Supabase. Si le mot de passe contient des caractères réservés (`#`, `&`, `?`, espace), les encoder dans l’URL. Ne jamais coller les URL réelles dans GitHub ni dans le code client.

## GitHub

Un workflow est disponible dans `.github/workflows/ci.yml`. Après avoir créé un dépôt GitHub vide :

```sh
git remote add origin https://github.com/VOTRE-COMPTE/ia-camp-ci.git
git add .
git commit -m "Initial IA CAMP CI website"
git push -u origin main
```

Le fichier `.gitignore` exclut `.env`, `.env.local`, les dépendances et les fichiers générés. Seul `.env.example`, qui ne contient aucun secret, est destiné au dépôt.

## Vercel

1. Dans Vercel, choisir **Add New → Project** et importer le dépôt GitHub.
2. Garder le preset Next.js et les commandes de build par défaut. Le `postinstall` génère le client Prisma.
3. Dans **Settings → Environment Variables**, ajouter `DATABASE_URL` pour **Production**, **Preview** et **Development**, avec l’URL Supabase **Transaction pooler** correspondante.
4. Lancer le premier déploiement. Avant ce premier déploiement, exécuter localement `npm run db:deploy` avec le `DIRECT_URL` Supabase dans `.env`.
5. Pour les évolutions futures du schéma, créer une migration en développement avec `npm run db:migrate`, puis exécuter `npm run db:deploy` contre la base cible avant de publier le code qui en dépend.

`DIRECT_URL` n’est pas requis par les fonctions du site en production; il est nécessaire aux migrations. Ne pas exécuter une migration destructrice automatiquement à chaque build Vercel.

## E-mails (Resend)

Le site peut prévenir l’équipe par e-mail à chaque nouvelle demande d’adhésion et à chaque nouvelle demande d’entreprise. Sans configuration, rien n’est envoyé et le site fonctionne normalement.

1. Créer un compte gratuit sur [resend.com](https://resend.com) avec l’adresse qui doit recevoir les alertes (par exemple `iacamci07@gmail.com`).
2. Dans **API Keys**, créer une clé avec la permission **Sending access**.
3. Dans Vercel, **Settings → Environment Variables**, ajouter `RESEND_API_KEY` (Production et Preview), puis redéployer.
4. Facultatif : `ADMIN_NOTIFICATION_EMAIL` pour un autre destinataire, `EMAIL_FROM` pour un autre expéditeur.

Sans domaine vérifié dans Resend, l’expéditeur est `onboarding@resend.dev` et les e-mails ne peuvent partir que vers l’adresse du compte Resend. Les e-mails aux membres (confirmation d’adresse, mot de passe oublié) ont besoin d’un nom de domaine vérifié :

1. Dans Resend, **Domains → Add Domain**, ajouter le domaine du site (par exemple `iacamci.ci`) et créer chez l’hébergeur du domaine les enregistrements DNS indiqués, puis attendre la vérification.
2. Dans Vercel, ajouter `EMAIL_FROM` avec une adresse de ce domaine, par exemple `IA CAMP CI <noreply@iacamci.ci>`, puis redéployer. Si le site a son propre nom de domaine, ajouter aussi `SITE_URL` (par exemple `https://iacamci.ci`) : les liens des e-mails l’utilisent, sinon ils pointent vers l’adresse Vercel.

Tant que ce n’est pas fait, l’inscription et le formulaire « Mot de passe oublié » fonctionnent, mais les e-mails n’arrivent pas aux membres (l’échec est journalisé).

L’envoi se fait après la réponse au visiteur et n’est pas réessayé en cas d’échec : chaque demande reste de toute façon visible dans le tableau de bord de l’administration.

## Services restant à configurer

La connexion et l’inscription utilisent PostgreSQL via Prisma. Sur Vercel, ajouter `DATABASE_URL` dans les variables d’environnement pour activer ces formulaires. Le stockage de fichiers et les paiements ne sont pas encore configurés. La confirmation de l’adresse e-mail ne bloque pas l’accès au compte : un membre non confirmé peut se connecter et demander une adhésion, et l’administration voit si son adresse est confirmée.

## Vérifications

```sh
npm run db:validate
npm run db:generate
npm run lint
npm run typecheck
npm run build
```

Les prix sont des entiers en XOF. Les catégories et montants restent configurables en base ; aucune cotisation fictive n’est ajoutée. Les vérifications d’autorisations doivent toujours être faites côté serveur avant d’exposer les futures routes et actions.

