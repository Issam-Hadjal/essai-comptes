# Essai Comptes

Un espace membre par email, puis par Google et Microsoft, pour essayer les comptes Better Auth.

Ce dépôt est né du [modèle Next.js](https://github.com/Issam-Hadjal/modele-next). Les consignes des
agents, la pile et les commandes sont dans [AGENTS.md](AGENTS.md).

## En local

```bash
npm ci
npm run dev
```

Puis ouvrir http://localhost:3000. Une page qui lit la base demande `DATABASE_URL`, que seul
Vercel connaît : pour essayer le projet sur une base PGlite neuve, `npm run build`, puis
`node scripts/e2e-server.mjs` (port 3000). Les comptes demandent en plus leur adresse, une
valeur d’essai pour le secret, et un dossier où les e-mails arrivent comme fichiers :

```bash
BETTER_AUTH_URL=http://localhost:3000 BETTER_AUTH_SECRET=essai-local-0123456789abcdef0123456789 \
  MAIL_DIR=/tmp/essai-comptes-mails node scripts/e2e-server.mjs
```

Les boutons « Continuer avec Google » et « Continuer avec Microsoft » n’apparaissent qu’avec les clés
de ces services, qui ne vivent que chez Vercel : en local, ils restent cachés.

Les tests :

```bash
npm test
npx playwright install chromium   # une fois
npm run build && npm run test:e2e
```

## Mise en production

Vercel déploie la branche `production` ; seule `dev` a sa préversion, avec sa copie de la
base de données. `production` n’avance que lorsque le propriétaire y fusionne `main`.
