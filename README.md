# MealBudget

Planificateur de repas économique : l'utilisateur indique son budget, son équipement, son temps, son régime et ses
allergies ; MealBudget génère un menu de 7 jours, les recettes et la liste de courses, avec un coût estimé.

> « Mange toute la semaine avec 25 €, sans te prendre la tête. »

---

## État du projet (MVP)

| Fonctionnalité | État |
| --- | --- |
| Landing page, tarifs, FAQ, pages SEO, sitemap, robots, JSON-LD | ✅ fonctionnel |
| Générateur de menus (moteur d'optimisation réel) | ✅ fonctionnel, testé (Vitest) |
| Planning hebdomadaire, remplacement intelligent (3 alternatives) | ✅ fonctionnel |
| Liste de courses (cocher, quantités, suppression, prix perso, total) | ✅ fonctionnel |
| Tableau de bord, historique, profil, prix personnalisés | ✅ fonctionnel (stockage navigateur) |
| Mode étudiant, catalogue de recettes, fiches recettes | ✅ fonctionnel |
| Limites de l'offre gratuite | ✅ côté navigateur (visiteurs) et côté serveur (comptes) |
| Comptes Supabase (inscription, connexion, synchronisation menus / liste / préférences, limite serveur, déconnexion) | ✅ testé sur le projet de dev « mealbudget » |
| Mot de passe oublié / réinitialisation | ⚠️ code écrit, pas encore testé de bout en bout |
| Paiements Stripe (Checkout, Premium, portail, résiliation, webhook) | ✅ testé en mode test (carte 4242) ; webhook vérifié en production |
| Production en **mode réel** | ✅ clé restreinte `rk_live_`, prix réels, webhook réel `we_1UgUKM…` ; session `cs_live` vérifiée (aucun paiement réel effectué) |
| E-mails d'authentification | ✅ SMTP Brevo, expéditeur `noreply@send.mealbudget.eu` (sous-domaine délégué à Brevo par NS) |

Sans aucune variable d'environnement, l'application fonctionne en **mode local** : tout est enregistré dans le navigateur,
les pages de connexion l'indiquent clairement et les boutons de paiement affichent « Paiement bientôt disponible ».

---

## Démarrage rapide

Prérequis : Node.js ≥ 20.9 (testé avec Node 24), npm.

```bash
npm install
npm run dev          # http://localhost:3000
```

Autres commandes :

```bash
npm test             # tests du moteur (Vitest)
npm run typecheck    # génération des types de routes + TypeScript
npm run lint         # ESLint
npm run build        # build de production
npm run db:seed:generate   # régénère supabase/seed.sql depuis le catalogue
```

---

## Architecture

```
src/
├─ app/
│  ├─ (marketing)/     Landing, tarifs, guides SEO, pages légales (en-tête + pied de page)
│  ├─ (app)/           Application : tableau de bord, générateur, planning, courses, recettes, mode étudiant, profil
│  ├─ (auth)/          Connexion, inscription, mot de passe oublié / réinitialisation
│  ├─ (focus)/         Onboarding
│  ├─ api/             Route Handlers : generate, replace, plans, preferences, me, stripe/*
│  ├─ auth/callback    Retour des e-mails Supabase (PKCE ou token_hash)
│  └─ sitemap.ts, robots.ts, manifest.ts, icon.svg
├─ components/         UI réutilisable (shadcn/ui dans components/ui)
├─ lib/
│  ├─ catalog/         Ingrédients (prix indicatifs) + recettes : SOURCE UNIQUE du catalogue
│  ├─ engine/          Moteur de génération (TypeScript pur, testé)
│  ├─ domain/          Types métier + schémas Zod partagés client/serveur
│  ├─ store/           État local persistant (Zustand + localStorage)
│  ├─ supabase/        Clients navigateur / serveur / service role, session (proxy)
│  ├─ db/              Accès aux données Supabase (RLS)
│  ├─ sync/            Synchronisation client ↔ serveur pour les comptes connectés
│  ├─ stripe/, billing/  Configuration Stripe, offres et limites freemium
│  ├─ pricing/         Abstraction des sources de prix (indicatif → enseignes plus tard)
│  ├─ ai/              Point d'extension IA (désactivé) avec validation stricte
│  └─ seo/             Contenu des guides
├─ proxy.ts            Rafraîchissement de session Supabase (« middleware » de Next.js 16)
supabase/
├─ migrations/         Schéma SQL : tables, index, contraintes, politiques RLS, trigger
└─ seed.sql            Catalogue (généré)
scripts/generate-seed.ts
```

**Stack** : Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS 4, shadcn/ui (Radix), Zod 4,
Zustand, Supabase (Postgres + Auth), Stripe, Vitest. Hébergement prévu : Vercel.

### Le moteur de génération (`src/lib/engine`)

- **Filtrage** : équipement (au moins un équipement compatible, ou « sans cuisson »), temps maximum, régime
  (déduit de l'origine des ingrédients), allergènes, aliments exclus.
- **Coût réel du panier** : calculé en **conditionnements entiers** (1 paquet de pâtes, 1 boîte de tomates…), comme en
  caisse. C'est ce qui pousse naturellement à **réutiliser les ingrédients** : la 2ᵉ utilisation d'une boîte déjà achetée
  ne coûte rien.
- **Objectif optimisé** : coût du panier + forte pénalité au-delà du budget (marge de 3 %) + gaspillage des produits
  frais non consommés + variété (répétitions, même féculent trop souvent) + apport calorique minimal par jour.
- **Recherche** : constructions gloutonnes randomisées, recherche locale (repas par repas et « par groupe » : toutes les
  occurrences d'une recette), recherche locale itérée, puis réparation du budget. Déterministe pour une graine donnée.
  Environ 50 à 100 ms par génération.
- **Batch cooking** : un plat « meal prep » peut revenir 3 fois dans la semaine, un plat classique 2 fois.
- **Remplacement** : 3 alternatives (moins chère, plus rapide, plus simple) avec l'impact réel sur le panier.
- **Économies** : remplacements successifs qui font baisser le panier (montant cumulable affiché au tableau de bord).
- **Ingrédients facultatifs** (herbes, ail, certaines épices) : affichés dans la recette mais non comptés dans le coût.
- **« Ce que j'ai déjà »** : les produits que l'utilisateur possède ne sont pas ajoutés au panier.

Mesures réalisées avec les prix indicatifs actuels (1 personne, plaques + micro-ondes, 30 min) : 21 repas tiennent
dans 25 € sur 20 graines testées ; 14 repas (midi + soir) tournent autour de 20 €. Avec un budget trop bas, le moteur
renvoie le panier le moins cher trouvé **et l'indique clairement**.

### Prix

Les prix du catalogue sont des **estimations indicatives** (ordre de grandeur en supermarché discount), **jamais
présentées comme des prix réels** : un avertissement l'indique partout où un prix apparaît. L'utilisateur peut saisir
ses propres prix (liste de courses ou profil) ; tout est recalculé. `src/lib/pricing/provider.ts` décrit l'interface
prévue pour brancher des prix par enseigne.

### IA (plus tard)

`src/lib/ai/menu-assistant.ts` définit l'interface d'un assistant. Règle : l'IA ne peut que **choisir des recettes
existantes** ; sa proposition est validée (identifiants, créneaux, régime, allergies) puis **chiffrée par le moteur**.
Elle n'invente ni ingrédient ni prix.

---

## Configuration de Supabase (comptes et synchronisation)

> Projet de développement actuel : **mealbudget** (région Paris, `eu-west-3`), schéma + catalogue appliqués,
> URL et clé publique dans `.env.local`. Les étapes ci-dessous servent pour un nouveau projet (ex. production).
>
> E-mails : le service d'envoi intégré de Supabase n'envoie qu'aux membres de l'organisation et avec un faible
> quota horaire. Pour de vrais utilisateurs, configure un SMTP (Authentication › Emails › SMTP Settings).

1. Crée un projet sur [supabase.com](https://supabase.com) (offre gratuite suffisante pour démarrer).
2. Dans **SQL Editor**, exécute dans l'ordre :
   - `supabase/migrations/20261126000000_init.sql` (tables, index, contraintes, RLS, trigger) ;
   - `supabase/seed.sql` (catalogue de recettes et ingrédients).
   Ou, avec la CLI Supabase : `supabase link` puis `supabase db push` et exécution du seed.
3. **Authentication › URL Configuration** :
   - *Site URL* : l'URL du site (ex. `https://mealbudget.vercel.app`) ;
   - *Redirect URLs* : ajoute `https://<ton-domaine>/auth/callback` (et `http://localhost:3000/auth/callback` en local).
4. Copie `.env.example` en `.env.local` et renseigne `NEXT_PUBLIC_SUPABASE_URL`,
   `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (ou la clé `anon`) et `SUPABASE_SERVICE_ROLE_KEY` (serveur uniquement).

Sécurité : RLS activée sur toutes les tables ; chaque utilisateur n'accède qu'à ses lignes ; le catalogue est en lecture
seule ; `subscriptions` n'est modifiable que par la clé service role (webhook) ; `usage_events` (compteurs de l'offre
gratuite) est en insertion seule, donc supprimer un menu ne remet pas le compteur à zéro.

## Configuration de Stripe (abonnements)

> Déjà créé sur le compte « New business » (**mode réel**) : produit `prod_VhWSlA2cUSjeXi`, prix mensuel
> `price_1Ug7PzDMxQ6ObZO34L5JCkFZ` (3,99 € TTC), prix annuel `price_1Ug7PzDMxQ6ObZO3J8V4rFhJ` (29,99 € TTC), portail
> client `bpc_1Ug7QHDMxQ6ObZO3Yvw93OMQ` (résiliation en fin de période, changement d'offre, factures).
> Le compte doit être **activé** (identité, IBAN) avant de pouvoir encaisser. Au retour de Checkout et du portail,
> `/api/stripe/sync` met l'abonnement à jour même sans webhook (utile en local).

1. Dans le tableau de bord Stripe (mode **test** d'abord), crée un produit « MealBudget Premium » avec deux prix
   récurrents : 3,99 €/mois et 29,99 €/an. Note leurs identifiants `price_…`.
2. Renseigne `STRIPE_SECRET_KEY`, `STRIPE_PRICE_MONTHLY`, `STRIPE_PRICE_YEARLY`.
3. Webhook : endpoint `https://<ton-domaine>/api/stripe/webhook`, événements `checkout.session.completed`,
   `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`. Renseigne
   `STRIPE_WEBHOOK_SECRET`. En local : `stripe listen --forward-to localhost:3000/api/stripe/webhook`.
4. Active le **portail client** Stripe (Settings › Billing › Customer portal) pour la gestion / résiliation.

Tant que ces variables manquent, `/api/stripe/*` renvoie 503 et l'interface n'affiche aucun bouton de paiement actif.

### Script de configuration Stripe

`npm run stripe:setup` crée (ou retrouve) le produit, les deux prix TTC et le portail client sur le compte de la
clé `STRIPE_SECRET_KEY` de `.env.local`, puis affiche les identifiants `STRIPE_PRICE_*` à reporter. Il refuse une clé
de production sauf avec `npm run stripe:setup -- --live`.

Passage en production : remplace la clé `sk_test_` par la clé réelle et les `STRIPE_PRICE_*` par les identifiants
réels (notés en commentaire dans `.env.local`), puis crée l'endpoint de webhook sur le domaine déployé.

## Déploiement sur Vercel

> Déployé : **https://mealbudget.eu** (domaine IONOS relié à Vercel ; les adresses `*.vercel.app` de production
> redirigent vers lui) — projet Vercel `mealbudget`, relié au dépôt GitHub privé `ryanaimealexandre/mealbudget`.
> **Chaque push sur `main` déploie automatiquement en production** ; les autres branches donnent une prévisualisation.
> Déploiement manuel possible : `npx vercel deploy --prod`. Webhook Stripe (mode test) : `we_1UgTRVDMxQ6ObZO3SUTJpxYS` vers
> `/api/stripe/webhook` (recréer avec `npm run stripe:webhook -- <url>`).
>
> Variables secrètes à saisir dans Vercel (Settings › Environment Variables) : `STRIPE_SECRET_KEY`,
> `SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_WEBHOOK_SECRET`. Sans elles, les paiements restent désactivés en ligne.
>
> Mode réel : les clés réelles vivent dans `.env.live` (ignoré par git et Vercel), importé dans Vercel en Production
> uniquement. Le développement local et les prévisualisations restent en mode test. Webhook réel recréable avec
> `npm run stripe:webhook:live`.

1. Pousse le projet sur GitHub puis importe-le dans Vercel (framework détecté automatiquement).
2. Ajoute les variables d'environnement de `.env.example` (au minimum `NEXT_PUBLIC_SITE_URL`).
3. Déploie. Pense à mettre à jour l'URL de redirection Supabase et l'endpoint du webhook Stripe avec le domaine final.

---

## Avant une mise en production

- Compléter les informations légales dans **`src/lib/legal.ts`** (nom de l'éditeur, SIREN, adresse ou domiciliation,
  e-mail de contact, mention TVA, médiateur de la consommation) : les mentions légales, la politique de confidentialité
  et les CGU/CGV se mettent à jour automatiquement. Tant qu'un champ est vide, il s'affiche « À compléter » sur le site.
- Les paiements exigent une case cochée « accès immédiat et renonciation au droit de rétractation » (vérifiée côté
  serveur et horodatée dans les métadonnées Stripe).
- Tester l'inscription, la connexion, la réinitialisation et la synchronisation sur un vrai projet Supabase.
- Tester le parcours d'abonnement en mode test Stripe (paiement, webhook, portail, résiliation).
- Faire relire les prix indicatifs et, si possible, les ajuster à partir de relevés réels.
- Ajouter une image Open Graph (`src/app/opengraph-image.tsx`) et un nom de domaine.

## Prochaines étapes suggérées

1. Valider l'authentification et la synchronisation avec un projet Supabase réel.
2. Activer Stripe en mode test et tester le cycle d'abonnement de bout en bout.
3. Enrichir le catalogue (plus de recettes, saisonnalité des légumes).
4. Prix par enseigne via `PriceProvider` (source de données autorisée).
5. Tests end-to-end (Playwright) des parcours principaux.
