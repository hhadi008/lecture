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

Les progrès des élèves sont enregistrés uniquement dans leur navigateur (`localStorage`, clé `petits-mots-v1`).

## Déployer

```
npx wrangler deploy
```

## Mode hors ligne

Il suffit d'ouvrir l'application une fois avec Internet : elle reste ensuite utilisable sans connexion. Si un nouveau fichier est ajouté au site, l'ajouter à la liste `CORE` de `public/sw.js`.
