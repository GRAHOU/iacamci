# Campagne avant l'ouverture : textes à publier

Lien de la chaîne : https://whatsapp.com/channel/0029VbEJqmH7IUYYlnCvXu0c

Sur Facebook, TikTok et en statut WhatsApp, collez le lien avec la publication : on ne peut pas scanner un QR code affiché sur son propre téléphone. Sur Instagram, mettez-le dans la bio.

Pour TikTok et Facebook, suivez plutôt [tiktok-facebook.md](tiktok-facebook.md) : vidéos, ordre et textes prêts à copier. Pour la chaîne WhatsApp, suivez [whatsapp.md](whatsapp.md). Le calendrier ci-dessous sert aux statuts et aux affiches.

| Jour | Visuel | Texte |
| --- | --- | --- |
| 1 | `videos/1-teaser.mp4` | Ici, on pratique l'IA. IA CAMP CI arrive bientôt en Côte d'Ivoire. Suivez la chaîne pour être prévenu de l'ouverture. |
| 2 | `affiches/1-bientot.png` | Formations, projets, communauté : IA CAMP CI se prépare. Qu'aimeriez-vous apprendre à faire avec l'IA ? Répondez en commentaire. |
| 3 | `videos/4-erreur.mp4` | L'IA s'est trompée. Vous avez trouvé en combien de secondes ? Dites-le en commentaire. |
| 4 | `affiches/2-etudiants.png` | Étudiants, l'IA peut vous aider à réviser, chercher et créer. Identifiez un camarade que ça intéresse. |
| 5 | `affiches/3-professionnels.png` | Quelle tâche vous prend le plus de temps chaque semaine ? Dites-le-nous : ce sera peut-être le sujet d'un atelier. |
| 6 | `videos/5-prompt.mp4` | Même IA, meilleure demande. Quelle est la dernière chose que vous avez demandée à une IA ? |
| 7 | `videos/2-pour-qui.mp4` | Étudiant, professionnel, entrepreneur ou simplement curieux : il y a une place pour vous. |
| 8 | `affiches/4-entrepreneurs.png` | Vous avez une idée ? Décrivez-la en une phrase dans les commentaires. |
| 9 | `videos/6-urgence.mp4` | 17 h 58, et le patron écrit. Identifiez un collègue à qui c'est déjà arrivé. |
| 10 | `affiches/5-parcours.png` | Quatre parcours se préparent. Lequel vous attire : IA, automatisation, développement ou création ? |
| 12 | `videos/3-rejoindre.mp4` | La communauté commence avant l'ouverture. Suivez la chaîne, puis invitez un ami. |
| 14 | `affiches/6-communaute.png` | Les idées avancent mieux ensemble. Merci à celles et ceux qui nous suivent déjà ! |

## Textes de la voix off des vidéos 4 à 8

Voix enregistrées dans `source/voix/`. Pour changer une voix sans recalculer les images : `node communication/source/videos.mjs --son 4-erreur`.

**4-erreur**

> L'IA vient de faire une erreur.
> Quelle est la capitale de la Côte d'Ivoire ? L'IA répond : Abidjan.
> Faux ! C'est Yamoussoukro.
> L'IA peut se tromper.
> Apprenez à la vérifier, avec i-a camp cé-i.

**5-prompt**

> Vous parlez mal à l'IA.
> Demande floue, réponse banale.
> Demande précise : à qui, pour quoi, sur quel ton. Et la réponse change.
> Même IA, meilleure demande.
> Venez pratiquer. Suivez i-a camp cé-i.

**6-urgence**

> Dix-sept heures cinquante-huit.
> Le patron veut son compte rendu. Ce soir !
> Donnez vos notes à l'IA : elle les met en ordre.
> Relu, corrigé, envoyé.
> Apprenez à faire pareil, avec i-a camp cé-i.

**7-comptes**

> Où suivre i-a camp cé-i ?
> Sur WhatsApp : les infos en premier.
> Sur TikTok : des vidéos courtes.
> Sur Facebook : on discute ensemble.
> Suivez-nous, on commence !

**8-a-quoi-ca-sert** (sans date, lien ni QR code ; voix à enregistrer)

> I-a camp cé-i, à quoi ça sert ?
> À apprendre l'IA, en pratiquant.
> À créer des projets, du besoin à la solution.
> À rencontrer des entreprises.
> Et à avancer ensemble, même quand on débute.
> I-a camp cé-i : ici, on pratique l'IA.

## Refaire les visuels

`node communication/source/affiches.mjs` pour les affiches, `node communication/source/videos.mjs` pour les vidéos (Chrome, Python avec NumPy et ffmpeg requis). Les textes sont en haut des scripts de `affiche.html`, `video.html` (vidéos 1 à 3) et `scenes3d.html` (vidéos 4 à 8, en 3D avec Three.js ; robot et décors dans `studio3d.js`). Pour une seule vidéo : `node communication/source/videos.mjs 4-erreur`.

Photos : Unsplash. Musique : originale, créée par `musique.py`. Voix off : ElevenLabs, voix « Hugo », dans `source/voix/`. Si une voix change, ajuster aussi les temps `PHRASES` de `videos.mjs`.
