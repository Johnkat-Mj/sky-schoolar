# Architecture frontend

## 1. Choix: FSD pragmatique

FSD convient au projet parce que l'application contient de nombreux domaines, plusieurs parcours et des composants partages. Une version stricte appliquee en une seule fois serait cependant couteuse et risquee avec le prototype actuel.

La cible est donc:

```text
apps/app/src/
  app/
  routes/
  pages/
  widgets/
  features/
  entities/
  shared/
```

Le design system reste dans `packages/ui`. Le dossier frontend `shared` contient uniquement les outils propres a l'application web.

## 2. Responsabilite des couches

### `app`

Composition globale et initialisation:

- providers Query, i18n et theme;
- session/context bootstrap;
- router context;
- gestion globale des erreurs;
- configuration des outils de developpement;
- styles applicatifs.

Exemples:

```text
app/
  providers/
    app-providers.tsx
    query-provider.tsx
  session/
    session-context.ts
  styles/
```

### `routes`

Adaptateurs TanStack Router uniquement:

- `createFileRoute`;
- validation des search params;
- loader/beforeLoad;
- redirection;
- choix du layout/page;
- metadata de route.

Une route ne doit pas contenir un ecran de plusieurs centaines de lignes.

Exemple:

```tsx
export const Route = createFileRoute('/_app/settings/roles')({
  beforeLoad: requirePermission('roles.read'),
  component: RolesSettingsPage,
})
```

### `pages`

Composition d'un ecran route:

- assemble widgets et features;
- porte les search params de page;
- gere les etats loading/error/empty de l'ecran;
- ne contient pas de logique metier serveur complexe.

Organisation par surface puis domaine:

```text
pages/
  staff/
    onboarding/
    settings-roles/
    settings-users/
    students-list/
  parent/
    dashboard/
  public/
    enrollment/
  auth/
    login/
```

### `widgets`

Blocs autonomes composes, visibles a l'echelle d'une page:

- dashboard shell;
- settings navigation;
- student detail panel;
- payment workspace;
- school switcher compose;
- data table configuree pour un domaine.

Un widget peut importer des `features`, `entities` et `shared`, mais pas une `page`.

### `features`

Cas d'usage exprime par un verbe:

- `auth/login`;
- `school/switch-school`;
- `onboarding/create-school`;
- `onboarding/configure-school`;
- `onboarding/complete-onboarding`;
- `members/invite-member`;
- `roles/create-role`;
- `roles/edit-role`;
- `students/create-student`;
- `payments/collect-payment`;
- `cash/close-session`.

Structure recommandee d'une feature:

```text
features/roles/create-role/
  api/
    create-role.mutation.ts
  model/
    schema.ts
  ui/
    create-role-dialog.tsx
  index.ts
```

La feature expose une API publique locale dans son `index.ts`. Les autres slices ne doivent pas importer ses fichiers internes.

### `entities`

Representation frontend d'un objet metier et operations de lecture associees:

```text
entities/role/
  api/
    role.queries.ts
    role.keys.ts
  model/
    role.types.ts
    role.mapper.ts
  ui/
    role-badge.tsx
    role-select.tsx
  index.ts
```

Autres exemples: `school`, `membership`, `student`, `guardian`, `enrollment`, `fee`, `payment`, `cash-session`.

Une entity ne connait pas une feature. `student` ne doit pas importer `create-student`.

### `shared`

Infrastructure frontend reutilisable sans sens metier specifique:

```text
shared/
  api/
    client.ts
    query-client.ts
    api-error.ts
  config/
  i18n/
  lib/
  routing/
  ui/
```

`shared/ui` ne duplique pas jk-ui. Il contient seulement des compositions propres a l'app qui n'appartiennent pas au package design system.

## 3. Regles de dependance

Les imports descendent uniquement:

```text
app/routes -> pages -> widgets -> features -> entities -> shared
```

Exceptions controlees:

- `pages` peut importer directement `features`, `entities` et `shared`;
- `features` peut composer plusieurs entities;
- des features independantes ne s'importent pas entre elles;
- la composition de plusieurs features se fait dans un widget ou une page;
- `packages/ui` est accessible a toutes les couches;
- `packages/shared` est accessible aux couches qui utilisent ses invariants purs.

Interdictions:

- import depuis `pages` dans `features`;
- import depuis une autre slice via un chemin interne;
- appel `tuyau` dans un composant `ui`;
- import direct d'un mock depuis une page migree;
- barrel global reexportant toute l'application.

## 4. API et TanStack Query

### Client

Le client Tuyau vit dans `shared/api`. Il gere:

- base URL;
- cookies/credentials;
- headers communs;
- ecole active;
- normalisation des erreurs;
- request ID si necessaire.

### Query keys

Chaque entity possede une factory de query keys:

```ts
export const roleKeys = {
  all: (schoolId: string) => ['schools', schoolId, 'roles'] as const,
  list: (schoolId: string, filters: RoleFilters) =>
    [...roleKeys.all(schoolId), 'list', filters] as const,
  detail: (schoolId: string, roleId: string) =>
    [...roleKeys.all(schoolId), 'detail', roleId] as const,
}
```

L'ecole active fait partie des query keys pour eviter de melanger les caches entre ecoles.

### Mutations

Une mutation:

- appelle l'endpoint type Tuyau;
- transforme l'erreur vers `ApiError`;
- invalide ou met a jour les queries pertinentes;
- n'affiche pas elle-meme un toast global;
- laisse la feature decider du feedback utilisateur.

### SSR

- session et contexte ecole charges dans `beforeLoad`/loader du layout prive;
- prefetch des donnees critiques dans les loaders;
- dehydration/hydration via Query;
- aucune lecture de `localStorage` pour determiner l'identite ou l'ecole autorisee au premier rendu;
- cookies pour langue/theme et identifiant d'ecole active si le modele le retient.

## 5. Routing et permissions

Les layouts pathless restent:

- `_site`: public;
- `_auth`: authentification;
- `_app`: staff authentifie;
- `_parent`: parent authentifie.

Le layout `_app`:

1. charge la session;
2. charge le contexte ecole actif;
3. redirige vers login ou choix d'ecole si necessaire;
4. expose permissions et scopes dans le router context;
5. compose le dashboard shell.

Le frontend masque ou desactive les actions non autorisees pour l'ergonomie. L'API reste toujours l'autorite finale.

## 6. Formulaires

Conventions:

- schema de formulaire proche de la feature;
- mapping explicite `form -> API payload`;
- erreurs champ/API affichees sans perdre les saisies;
- boutons avec etat pending et protection contre double soumission;
- confirmation pour actions destructives ou financieres;
- brouillon local uniquement si le parcours le demande;
- textes et erreurs via i18n.

Ne pas reutiliser directement un validator backend dans React si cela introduit Adonis/VineJS dans le bundle. Partager seulement les invariants purs ou utiliser un schema frontend adapte.

## 7. Internationalisation

Organisation recommandee:

```text
shared/i18n/
  config.ts
  provider.tsx
  server.ts
  locales/
    fr/
      common.json
      auth.json
      settings.json
    en/
    sw/
    ln/
```

Le chargement doit rester par langue active, puis peut etre decoupe par namespace lorsque la taille le justifie.

Regles:

- aucune phrase utilisateur dans les entities de donnees;
- les statuts stockent des codes, pas des libelles;
- les erreurs API utilisent un code traduit cote frontend;
- les formats date/nombre/devise utilisent la locale active;
- chaque PR fonctionnelle complete ses 4 langues ou marque explicitement la traduction a valider.

## 8. Tests frontend

Pyramide cible:

- tests unitaires: fonctions pures, mappings, permissions UI;
- tests composants: features et formulaires critiques;
- tests integration: pages avec API mockee au niveau HTTP;
- tests E2E: login, changement d'ecole, invitation, inscription, paiement et cloture caisse.

Les tests ne doivent pas tester l'implementation interne de jk-ui.

## 9. Strategie de migration de l'existant

Ne pas deplacer les 142 routes en une seule operation.

Pour chaque tranche:

1. creer entity et feature cibles;
2. creer la page FSD;
3. reduire le fichier `routes/*` a son adaptateur;
4. brancher l'API;
5. supprimer les imports mock du parcours;
6. ajouter tests et traductions;
7. supprimer les anciens composants devenus inutiles.

Premier exemple recommande:

```text
entities/session
entities/school
entities/onboarding
entities/membership
entities/role
features/auth/login
features/school/switch-school
features/onboarding/create-school
features/onboarding/configure-school
features/onboarding/complete-onboarding
features/members/invite-member
features/roles/manage-role
pages/auth/login
pages/staff/settings-users
pages/staff/settings-roles
```

## 10. Definition de fin frontend

Une tranche frontend est terminee lorsque:

- la route est mince;
- les donnees viennent de l'API;
- loading, empty, error et forbidden sont traites;
- les mutations gerent pending et erreurs;
- les query keys incluent le tenant;
- aucun mock du domaine n'est importe;
- les textes sont traduits;
- les tests pertinents passent;
- le build, le lint et le typecheck sont verts.
