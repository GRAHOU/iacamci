# Campagne avant l'ouverture : textes à publier

Lien de la chaîne : https://whatsapp.com/channel/0029VbEJqmH7IUYYlnCvXu0c

Sur Facebook, TikTok et en statut WhatsApp, collez le lien avec la publication : on ne peut pas scanner un QR code affiché sur son propre téléphone. Sur Instagram, mettez-le dans la bio.

| Jour | Visuel | Texte |
| --- | --- | --- |
| 1 | `videos/1-teaser.mp4` | Ici, on pratique l'IA. IA CAMP CI arrive bientôt en Côte d'Ivoire. Suivez la chaîne pour être prévenu de l'ouverture. |
| 2 | `affiches/1-bientot.png` | Formations, projets, communauté : IA CAMP CI se prépare. Qu'aimeriez-vous apprendre à faire avec l'IA ? Répondez en commentaire. |
| 4 | `affiches/2-etudiants.png` | Étudiants, l'IA peut vous aider à réviser, chercher et créer. Identifiez un camarade que ça intéresse. |
| 5 | `affiches/3-professionnels.png` | Quelle tâche vous prend le plus de temps chaque semaine ? Dites-le-nous : ce sera peut-être le sujet d'un atelier. |
| 7 | `videos/2-pour-qui.mp4` | Étudiant, professionnel, entrepreneur ou simplement curieux : il y a une place pour vous. |
| 8 | `affiches/4-entrepreneurs.png` | Vous avez une idée ? Décrivez-la en une phrase dans les commentaires. |
| 10 | `affiches/5-parcours.png` | Quatre parcours se préparent. Lequel vous attire : IA, automatisation, développement ou création ? |
| 12 | `videos/3-rejoindre.mp4` | La communauté commence avant l'ouverture. Suivez la chaîne, puis invitez un ami. |
| 14 | `affiches/6-communaute.png` | Les idées avancent mieux ensemble. Merci à celles et ceux qui nous suivent déjà ! |

## Premier message à publier sur la chaîne WhatsApp

> Bienvenue sur la chaîne IA CAMP CI !
> Ici, vous serez les premiers informés de l'ouverture, des formations et des rencontres.
> Partagez cette chaîne à une personne que l'IA intéresse.

## Refaire les visuels

`node communication/source/affiches.mjs` pour les affiches, `node communication/source/videos.mjs` pour les vidéos (Chrome, Python avec NumPy et ffmpeg requis). Les textes sont en haut des scripts de `affiche.html` et `video.html`.

Photos : Unsplash. Musique : originale, créée par `musique.py`. Voix off : ElevenLabs, voix « Hugo », dans `source/voix/`. Si une voix change, ajuster aussi les temps `PHRASES` de `videos.mjs`.
