# Etat reel du prototype

## Stack

Le projet est une application Next.js 15 avec App Router, React 19, TypeScript, Tailwind CSS, Prisma et SQLite. Le code utilise beaucoup de Server Actions pour les mutations. Prisma est actuellement configuré en SQLite, mais le schéma est écrit avec des identifiants `String` et des relations assez portables vers PostgreSQL.

Scripts utiles:

- `pnpm dev`: lance Next.js sur le port 3000.
- `pnpm build`: génère Prisma puis build Next.js.
- `pnpm db:push`: applique le schéma Prisma.
- `pnpm db:seed`: injecte les données de démonstration.
- `pnpm db:reset`: reset + seed.

## Architecture actuelle

L'application est structurée autour de trois espaces:

- espace staff: `src/app/(app)`
- authentification staff: `src/app/(auth)`
- portail parent: `src/app/parent`

Les principales bibliothèques métier sont dans `src/lib`:

- `session.ts`: contexte utilisateur, école active, permissions.
- `provision.ts`: création/provisionnement d'une école.
- `permissions.ts`: modules, permissions et rôles système.
- `finance.ts`: soldes, impayés, synthèses par classe/section/année.
- `money.ts`: montants en unités mineures et conversion multi-devise.
- `receipt.ts`, `receipt-pdf.ts`, `pdf.tsx`: reçus et documents PDF.
- `audit.ts`, `notifications.ts`, `reminders.ts`: audit, notifications et rappels.

## Modules visibles dans l'application

La navigation staff expose ces domaines selon les permissions:

- Pilotage: tableau de bord.
- Finance: paiements, caisse, comptes financiers, devises, frais scolaires, fréquences, réductions/bourses, dérogations, budget prévisionnel, rapports, rapprochement bancaire.
- Scolarité: élèves, inscriptions, transferts, structure académique, années scolaires, réinscription massive.
- Administration: écoles, utilisateurs, rôles/permissions, parents, paramètres, notifications, import CSV, audit.

## Maturité par domaine

| Domaine | Etat actuel |
| --- | --- |
| Multi-école | Base solide: les entités métier portent `schoolId`, école active en session, workspace switcher. |
| RBAC | Fonctionnel: rôles/permissions par école, propriétaire avec accès total. |
| Structure RDC | Bien amorcée: sections, niveaux, classes, options, chaîne de progression. |
| Inscriptions staff | Présentes mais partielles: workflow codé, certains cas incomplets. |
| Inscriptions parents | Présentes: portail parent, période d'inscription, workflow en attente. |
| Finances | Partie la plus cohérente: frais, paiements, allocations, caisse, multi-devise, annulation logique. |
| Reçus | Configurables au niveau école: style, template, logo, entête, pied, format de numéro, QR. |
| Notifications | Modèle et fonctions présents, envoi email simulé/loggé selon configuration. |
| White-label total | Pas encore présent: pas de thème complet, domaine par école, layout configurable ou catalogue de modules activables. |
| Déploiement copie séparée | Pas encore formalisé dans le code: le projet est surtout multi-tenant dans une seule application. |

## Lecture produit

Le prototype valide surtout une hypothèse: une école congolaise peut être modélisée avec une structure académique locale et un coeur financier utile. Pour devenir vendable, il faut maintenant réduire l'ambiguïté: choisir un MVP commercial plus net, stabiliser les flux critiques, ajouter tests et garde-fous, puis définir l'offre cloud/white-label/copie dédiée.
