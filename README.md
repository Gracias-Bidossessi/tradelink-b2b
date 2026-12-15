# TRADELINK-B2B

Plateforme de mise en relation commerciale (acheteurs / fournisseurs vérifiés).
Frontend : React 18 + Vite + TypeScript + shadcn/ui + TanStack Query.
Backend : Supabase (Lovable Cloud, projet `fcycclhvvssngeyebyye`).

## Adresses

| Quoi | URL |
|---|---|
| Site corrigé (gratuit) | https://gracias-bidossessi.github.io/tradelink-b2b/ |
| Dépôt du code | https://github.com/Gracias-Bidossessi/tradelink-b2b |
| Ancien site Lovable | https://tradelink-b2b.lovable.app |
| Projet Lovable | https://lovable.dev/projects/8bd7cee3-033f-4612-bac6-49ba14874daf |

## Lancer en local

```bash
npm install
npm run dev        # http://localhost:8080
npm run build      # build racine (Vercel/Netlify)
```

`.env` contient uniquement l'URL Supabase et la clé **anon** (publiques, déjà présentes dans le bundle).

## Déploiement GitHub Pages

Le site public est servi depuis la branche `gh-pages` (fichiers statiques du dossier `dist/`).
Le build doit être fait avec le préfixe du dépôt :

```bash
npm run build -- --base=/tradelink-b2b/
cp dist/index.html dist/404.html       # repli SPA pour les routes profondes
```

`App.tsx` lit `import.meta.env.BASE_URL` comme `basename` du routeur ; les partages et redirections
d'auth utilisent aussi ce préfixe. Pour un hébergement à la racine (domaine perso), `npm run build`
sans `--base` suffit (base `/`).

Après un build, remplacer le contenu de la branche `gh-pages` par `dist/` et pousser :
GitHub Pages reconstruit alors https://gracias-bidossessi.github.io/tradelink-b2b/.

## Base de données

Les migrations sont dans `supabase/migrations/`. La migration corrective du 2026-12-15 est
`20261215190000_repair_rls_signup_security.sql` ; elle a été appliquée via le SQL editor du Cloud
Lovable (sinon les Policies/RPC ne suivent pas un simple déploiement statique).

À savoir sur l'état du 2026-12-15 :

- l'inscription enregistre le rôle demandé (`buyer` ou `supplier` uniquement) via les métadonnées auth ;
- les profils publics passent par la vue `public_profiles` (colonnes limitées, profils approuvés) ;
- l'auto-inscription est **confirmée automatiquement** (réglage Supabase Auth) car l'URL de retour
  des e-mails reste le site Lovable. L'approbation manuelle par l'admin reste obligatoire ;
- la réinitialisation du mot de passe renvoie encore vers le site Lovable (même limite de redirection).

## Paiement

`PaymentDialog` et les edge functions FedaPay existent mais ne sont branchés sur aucun écran : aucun
bouton « Payer », aucun écran de deal, 0 transaction. Ne pas promettre le paiement en ligne tant que
ce parcours n'est pas construit et testé (clés FedaPay, webhook, montants côté serveur).

## Scripts

- `npm run build` — build de production Vite
- `npm run lint` — ESLint
- `npx tsc --noEmit -p tsconfig.app.json` — contrôle TypeScript
