# À petits mots

Application de lecture (lire, comprendre, s'exprimer) servie par un Cloudflare Worker en « static assets ».
Site : https://lecture.app-etude.workers.dev

## Structure

- `public/index.html` : toute l'application (HTML, CSS et JavaScript dans un seul fichier).
- `public/sw.js` : service worker pour le mode hors ligne (réseau d'abord, copie en cache si pas de connexion).
- `public/manifest.webmanifest` et `public/icons/` : installation sur l'écran d'accueil (`icons/icon.svg` est la source des PNG).
- `public/fonts/` : police OpenDyslexic (licence SIL OFL 1.1, voir `OpenDyslexic-LICENSE.txt`), proposée dans « Aa Confort ».
- `public/_headers` : en-têtes HTTP (le service worker est toujours revalidé).
- `wrangler.json` : configuration du déploiement (`assets.directory = ./public`).

La rubrique « Dictée » (`#/dictee/<histoire>/<phrase>`) lit 3 phrases par histoire (objet `DICTATIONS` dans `index.html`) et corrige mot par mot.

## Profils (lecteurs)

À l'ouverture, l'application demande « Qui lit aujourd'hui ? ». Il y a pour l'instant 2 profils (`MAX_USERS` dans `index.html`), chacun avec un prénom, une image et un code secret facultatif à 4 chiffres (« Modifier le profil »). Le lecteur choisi reste actif jusqu'à la fermeture de l'onglet ou de l'application ; le bouton en haut à droite permet de changer de lecteur.

Tout reste dans le navigateur (`localStorage`) :
- `petits-mots-users` : la liste des profils (le code est stocké sous forme d'empreinte SHA-256, ce n'est pas une vraie sécurité : il sert à éviter les erreurs de profil entre élèves) ;
- `petits-mots-v1:<id>` : les progrès et réponses du profil ;
- `petits-mots-prefs:<id>` : ses réglages de lecture (taille, police, interligne).

Les anciennes données (`petits-mots-v1` et `petits-mots-prefs`, avant les profils) sont reprises automatiquement dans le premier profil. Les profils ne sont pas synchronisés entre appareils.

## Déployer

```
npx wrangler deploy
```

## Mode hors ligne

Il suffit d'ouvrir l'application une fois avec Internet : elle reste ensuite utilisable sans connexion. Si un nouveau fichier est ajouté au site, l'ajouter à la liste `CORE` de `public/sw.js`.
