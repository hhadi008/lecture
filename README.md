# À petits mots

Application de lecture (lire, comprendre, s'exprimer) servie par un Cloudflare Worker en « static assets ».
Site : https://lecture.app-etude.workers.dev

## Structure

- `public/index.html` : toute l'application (HTML, CSS et JavaScript dans un seul fichier).
- `wrangler.json` : configuration du déploiement (`assets.directory = ./public`).

Les progrès des élèves sont enregistrés uniquement dans leur navigateur (`localStorage`, clé `petits-mots-v1`).

## Déployer

```
npx wrangler deploy
```
