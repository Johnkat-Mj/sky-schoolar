# Guide des agents - Sky Schoolar

Ce fichier est le point d'entree obligatoire pour tout agent qui intervient dans
ce depot. Il explique comment retrouver l'etat reel, choisir un perimetre et
livrer sans casser l'architecture ni le travail deja present.

Les instructions d'un utilisateur priment sur ce guide. En cas de contradiction
entre un document et le code verifie, le code et ses tests priment; le document
doit ensuite etre corrige dans le meme changement.

## 1. Les 10 premieres minutes

Avant toute modification:

1. executer `git status --short` sans supposer que les changements presents
   appartiennent a l'agent;
2. lire [`docs/README.md`](docs/README.md), puis l'audit, la matrice et la
   roadmap qu'il reference;
3. identifier un seul domaine fonctionnel et son statut reel: `Termine`,
   `Partiel`, `Mock`, `Placeholder` ou `Absent`;
4. rechercher les routes, pages, entities, features, endpoints, migrations et
   tests deja lies a ce domaine;
5. lire au moins une tranche terminee voisine avant de proposer une nouvelle
   structure;
6. annoncer le perimetre exact et conserver hors perimetre les routes, mocks et
   changements deja presents.

Commandes utiles pour cette reconnaissance:

```bash
git status --short
rg --files docs apps packages
rg -n "~/data/|PagePlaceholder" apps/app/src/routes
rg -n "nom-du-domaine" apps/app/src apps/api/app apps/api/tests
```

Ne jamais commencer par deplacer des dossiers, renommer des routes ou nettoyer
des mocks globalement.

## 2. Sources de verite

Lire les sources dans cet ordre:

1. code, migrations, routes generees et tests executes;
2. [`docs/status/01-audit-etat-actuel.md`](docs/status/01-audit-etat-actuel.md);
3. [`docs/status/02-matrice-fonctionnelle.md`](docs/status/02-matrice-fonctionnelle.md);
4. [`docs/status/03-roadmap-restante.md`](docs/status/03-roadmap-restante.md);
5. contrats et decisions d'architecture;
6. vision produit.

Documents structurants:

- [`docs/work-plan/01-decisions-architecture.md`](docs/work-plan/01-decisions-architecture.md);
- [`docs/work-plan/02-architecture-frontend.md`](docs/work-plan/02-architecture-frontend.md);
- [`docs/work-plan/03-architecture-backend.md`](docs/work-plan/03-architecture-backend.md);
- [`docs/backend/04-contrats-api.md`](docs/backend/04-contrats-api.md);
- [`docs/backend/06-codes-erreur-api.md`](docs/backend/06-codes-erreur-api.md);
- [`docs/generated-files.md`](docs/generated-files.md);
- [`docs/bootstrap.md`](docs/bootstrap.md).

Ne pas ressusciter un document supprime. Git conserve son historique; l'index
documentaire explique pourquoi les anciens plans ont ete retires.

## 3. Etat du projet a retenir

Le projet est un monorepo pnpm/Turborepo:

```text
apps/api       API AdonisJS 7, Lucid et PostgreSQL
apps/app       application TanStack Start, React 19 et TanStack Router
packages/ui    design system local base sur jk-ui
packages/shared invariants TypeScript purs et stables
docs           documentation active et etat de livraison
```

Les tranches F1-F7 du coeur sont migrees: identite, tenancy/RBAC, settings,
onboarding, structure academique, staff, inscriptions et encaissement. Le depot
reste volontairement hybride: plusieurs domaines secondaires utilisent encore
des mocks ou des placeholders. Ce n'est pas une autorisation a les presenter
comme termines, ni une raison de les supprimer hors de la tranche traitee.

La priorite exacte est dans la roadmap. Au moment de ce guide, les bloqueurs de
production precedent l'ajout de nouvelles maquettes fonctionnelles.

## 4. Principe de livraison

Toute evolution fonctionnelle est une tranche verticale, petite et verifiable:

```text
migration
  -> model/query
  -> service applicatif
  -> validator
  -> controller/transformer
  -> permission et route
  -> tests API tenancy/RBAC
  -> generation Tuyau
  -> entity frontend
  -> feature/mutation
  -> page FSD
  -> route mince
  -> i18n et jk-ui
  -> tests et documentation
```

Une tranche peut commencer sur une API deja existante. Dans ce cas, verifier son
contrat et ses tests avant de brancher le frontend. Ne pas simuler dans React une
regle ou un calcul que le backend devrait garantir.

### Perimetre d'une tranche

- conserver les URL frontend existantes sauf demande explicite;
- conserver les layouts pathless `_site`, `_auth`, `_app` et `_parent`;
- ne supprimer que les mocks et composants devenus inutiles dans le domaine
  effectivement migre;
- ne pas reformater ou reorganiser des fichiers sans rapport;
- ne pas melanger une migration fonctionnelle avec une refonte generale;
- mettre a jour la matrice et la roadmap dans le meme changement.

## 5. Architecture frontend

La cible est un FSD pragmatique:

```text
app/routes -> pages -> widgets -> features -> entities -> shared
```

### Responsabilites

- `routes`: declaration TanStack, search params, loaders, redirections et choix
  de page uniquement;
- `pages`: composition de l'ecran et etats loading/error/empty/forbidden;
- `widgets`: blocs de page autonomes qui composent plusieurs slices;
- `features`: action utilisateur exprimee par un verbe et ses mutations;
- `entities`: types frontend, mappers, query keys, lectures et UI metier stable;
- `shared`: client HTTP, erreurs, config, utilitaires et primitives sans sens
  metier;
- `packages/ui`: design system reutilisable, sans appels API ni regles metier.

Une route migree doit ressembler a ceci:

```tsx
import { createFileRoute } from '@tanstack/react-router'
import { FeesPage } from '~/pages/staff/finance/fees-page'

export const Route = createFileRoute('/_app/fees')({ component: FeesPage })
```

### Dependances et transition

- ne jamais importer une `page` depuis une `feature` ou une `entity`;
- ne pas faire communiquer deux features directement: composer dans la page ou
  le widget;
- ne pas ajouter d'appel Tuyau dans un composant visuel;
- ne pas ajouter d'import `~/data` dans une tranche migree;
- ne pas creer de barrel global qui masque les dependances;
- suivre la tranche terminee la plus proche plutot que creer une abstraction
  generique prematuree.

Des adaptateurs de domaine existent encore dans `shared/api/*.ts` et importent
des mappers d'entities. C'est une transition connue. Ne pas les deplacer en
masse. Pour etendre un domaine existant, conserver sa convention locale. Pour
un nouveau domaine, garder le client Tuyau et la normalisation generique dans
`shared/api`, puis placer les types, mappers et query keys dans son entity.

## 6. Donnees frontend: TanStack Query et Tuyau

TanStack Query et Tuyau sont obligatoires pour toute donnee serveur.

Regles:

- utiliser le registre `@schoolar/api/registry`, jamais les models Lucid;
- passer par le client de `apps/app/src/shared/api/client.ts`;
- envoyer `x-school-id` sur chaque requete metier privee;
- inclure `schoolId` dans chaque query key tenant-aware;
- inclure dans la key tous les filtres qui changent la reponse;
- mapper explicitement DTO API vers type frontend lorsque les formes divergent;
- normaliser les erreurs en `ApiError` et traduire leur `code` dans l'UI;
- invalider toutes les queries affectees apres mutation;
- utiliser `enabled` pour ne pas appeler une route tenant sans ecole active;
- traiter loading, empty, error, forbidden et pending;
- ne pas copier une reponse serveur dans un store global;
- ne jamais calculer un solde, un ledger ou une aggregation financiere critique
  uniquement dans le navigateur.

Le typage Tuyau doit guider le contrat. Les casts `as never` deja presents sont
des contournements localises, pas un modele a propager sans verifier d'abord le
registre genere et la signature de la route.

## 7. UI et jk-ui

Les composants jk-ui locaux de `packages/ui` sont obligatoires. Avant d'ajouter
une primitive, chercher ce qui existe:

```bash
rg --files packages/ui/src/components
rg -n "export|interface .*Props" packages/ui/src/components/jk
```

Conventions:

- importer par sous-chemin, par exemple
  `@schoolar/ui/jk/button` ou `@schoolar/ui/molecules/status-badge`;
- reutiliser d'abord les composants, layouts et tokens existants;
- verifier les props dans le fichier local, ne jamais les inventer;
- jk-ui distingue `variant` et `intent`, par exemple
  `variant="solid" intent="primary"`;
- utiliser `cx()` de `@schoolar/ui/lib/utils`, pas une nouvelle convention de
  fusion de classes;
- conserver react-aria-components, les libelles accessibles, focus et clavier;
- ne pas modifier un composant du design system pour un besoin propre a une
  seule page: composer localement;
- ne pas installer une copie concurrente de jk-ui dans `apps/app`;
- ne pas lancer une mise a jour du registre jk-ui sans demande explicite et
  verification du diff de chaque composant possede localement.

Les styles semantiques vivent dans `packages/ui/src/styles`. Ne pas introduire
une palette ad hoc dans une page si un token ou un intent couvre deja le besoin.

## 8. Internationalisation

L'application supporte `fr`, `sw`, `en` et `ln`. Tout nouveau texte utilisateur
doit passer par `useI18n()` et etre disponible dans les quatre langues.

Regles:

- stocker des codes metier, jamais des libelles traduits;
- traduire les codes d'erreur API cote frontend;
- utiliser la locale active pour dates, nombres et devises;
- conserver la parite de cles entre les quatre dictionnaires;
- ne pas ajouter de texte français en dur, meme dans un etat vide ou un toast;
- suivre l'organisation i18n du domaine voisin et ne pas creer un nouveau
  systeme de traduction.

Les libelles en dur encore presents dans les routes mockees sont une dette
connue. Les corriger dans la tranche migree, sans lancer une traduction globale
hors perimetre.

## 9. Architecture backend

L'API reste un monolithe modulaire organise par domaines sous `apps/api/app`.
Ne pas creer de microservice, repository CRUD generique ou dossier technique
global pour contourner les frontieres existantes.

Flux attendu:

```text
middleware auth
  -> contexte ecole actif
  -> permission
  -> validator VineJS
  -> controller mince
  -> service applicatif
  -> transaction/persistence
  -> audit
  -> transformer
  -> reponse JSON stable
```

### Regles backend non negociables

- aucun acces DB complexe ni invariant metier dans un controller;
- toute query tenant utilise le `schoolId` issu du contexte valide;
- toute reference cliente est reverifiee dans la meme ecole;
- l'API verifie toujours permission, scope et politique de ressource;
- une route cross-tenant doit etre explicite, exceptionnelle et auditee;
- chaque payload est valide avec VineJS;
- les reponses passent par des transformers stables;
- les erreurs publiques ont un `code` stable documente et un `requestId`;
- les mutations importantes sont auditees;
- les operations multi-entites et financieres utilisent une transaction;
- les montants sont des entiers en unite mineure, jamais des floats;
- les paiements comptabilises ne sont pas supprimes: ils sont compenses;
- idempotence et verrouillage SQL sont obligatoires quand un doublon ou une
  concurrence peut casser une sequence, un solde ou un reçu.

Toute nouvelle route metier privee doit avoir au minimum un test nominal, un
test permission refusee et un test anti-fuite entre deux ecoles.

## 10. Base, migrations et fichiers generes

- creer une nouvelle migration; ne pas modifier une migration deja partagee
  pour changer un schema existant;
- ne jamais utiliser une commande destructrice sur une base sans autorisation;
- ne pas modifier manuellement `apps/api/.adonisjs/**` ni
  `apps/app/src/routeTree.gen.ts`;
- regenerer les index Adonis avec le build API et le registre Tuyau via le hook
  HMR du serveur de developpement;
- versionner les fichiers generes repertories dans
  [`docs/generated-files.md`](docs/generated-files.md);
- ne pas versionner les sorties `build`, `.output`, caches ou secrets;
- verifier les diffs generes et refuser les modifications sans rapport.

Commandes locales:

```bash
pnpm db:up
pnpm db:test:prepare
pnpm db:migrate
pnpm --filter @schoolar/api exec node ace permissions:seed
# attendre "tuyau: created api client registry", puis arreter le serveur
pnpm --filter @schoolar/api dev
pnpm --filter @schoolar/api build
```

## 11. Travail en depot partage

Le worktree peut etre sale avant l'arrivee d'un agent.

- ne jamais revert, reset, checkout ou supprimer un changement non cree par
  l'agent;
- lire les diffs avant de modifier un fichier deja change;
- si un changement concurrent touche exactement la meme logique et entre en
  conflit, s'arreter et demander un arbitrage;
- ignorer les changements sans rapport, mais ne pas les inclure dans un commit;
- eviter le formatage global sur un worktree sale;
- utiliser des commandes non interactives;
- ne pas amender, rebaser, pousser ou creer un commit sans demande explicite;
- ne jamais masquer un echec avec `--no-verify`, un skip ou une assertion
  affaiblie.

Avant edition, relever au minimum:

```bash
git status --short
git diff -- chemin/du/fichier
git diff --cached -- chemin/du/fichier
```

## 12. Tests et validation

Pendant le travail, executer les tests les plus proches. Avant de declarer une
tranche terminee, executer depuis la racine:

```bash
pnpm exec oxfmt --check <fichiers-modifies>
pnpm lint
pnpm typecheck
pnpm --filter @schoolar/api build
pnpm --filter @schoolar/app build
pnpm test
```

Si la suite API a besoin de PostgreSQL:

```bash
pnpm db:up
pnpm db:test:prepare
pnpm test
```

Ne pas annoncer “vert” sans commande executee. Si une verification est
impossible, indiquer exactement laquelle, pourquoi et le risque residuel.

Une regression documentee ou un skip conditionnel n'est pas un detail a cacher:
le mentionner dans la transmission et verifier qu'il etait connu avant le
changement.

## 13. Documentation a maintenir

Pour toute tranche fonctionnelle:

- mettre a jour la ligne concernee dans la matrice fonctionnelle;
- mettre a jour la roadmap si une action est terminee, decoupee ou bloquee;
- mettre a jour les contrats API et codes d'erreur si leur surface change;
- mettre a jour l'audit uniquement si le niveau de maturite ou un risque change;
- mettre a jour ce guide seulement si la facon de travailler change;
- supprimer une instruction obsolete plutot que conserver deux verites;
- verifier tous les liens Markdown locaux.

Les nombres de routes et tests sont des instantanes dates. Ne pas les copier
dans ce guide durable; les conserver dans l'audit.

## 14. Definition de fin

Une tranche n'est terminee que si:

- le comportement est persistant et relie de bout en bout;
- les URL existantes sont preservees sauf decision explicite;
- les routes frontend restent minces;
- aucun mock du domaine migre n'alimente encore le parcours;
- les mocks hors domaine sont intacts;
- TanStack Query, Tuyau, i18n et jk-ui sont utilises;
- tenant, permissions et scopes sont verifies par l'API;
- loading, empty, error, forbidden et pending sont traites;
- les quatre langues sont completees;
- les tests pertinents couvrent nominal, erreurs et isolation;
- fichiers generes et documentation sont a jour;
- format, lint, typecheck, builds et tests sont verts;
- aucun changement sans rapport n'a ete altere.

Une interface visuellement complete mais encore mockee reste `Mock`. Un endpoint
sans parcours frontend reste `Partiel`. Ne jamais surclasser l'etat dans la
documentation.

## 15. Transmission a l'agent suivant

Terminer chaque intervention avec une synthese courte suivant ce format:

```text
Objectif:
Perimetre traite:
Fichiers structurants modifies:
Contrats/migrations generes:
Tests executes et resultats:
Documentation mise a jour:
Risques ou limites connus:
Prochaine action exacte:
Changements preexistants laisses intacts:
```

La transmission doit distinguer clairement ce qui est termine, ce qui est
partiel et ce qui n'a pas ete touche. Elle ne doit jamais demander au prochain
agent de deviner l'etat depuis le seul diff Git.

## 16. Interdictions rapides

Ne pas:

- reecrire toutes les routes ou toute l'architecture en une fois;
- supprimer les mocks hors du domaine migre;
- appeler `fetch` directement pour contourner Tuyau;
- remplacer TanStack Query par un store de donnees serveur;
- inventer un composant ou une prop jk-ui;
- ajouter du texte utilisateur hors i18n;
- faire confiance au `schoolId` envoye dans un body;
- calculer des montants critiques uniquement dans React;
- modifier manuellement un fichier genere;
- affaiblir un test pour faire passer une implementation;
- nettoyer le worktree d'un autre contributeur;
- marquer un domaine termine sur la seule apparence de son UI.
