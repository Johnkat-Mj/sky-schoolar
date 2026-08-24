# Decisions d'architecture

## 1. Contexte

Sky Schoolar est un produit multi-ecole avec plusieurs surfaces futures: web cloud, portail parent, desktop local et synchronisation. Le frontend actuel est un prototype tres large et le backend commence seulement son socle identity/tenancy/RBAC.

L'architecture doit donc repondre a quatre besoins:

1. isoler clairement les domaines metier;
2. permettre une migration progressive des mocks vers l'API;
3. empecher les dependances circulaires et les acces cross-tenant;
4. rester assez simple pour une petite equipe.

## 2. Decisions retenues

### ADR-001 - Monolithe modulaire

L'API reste une seule application AdonisJS et une seule base PostgreSQL. Elle est decoupee en modules fonctionnels internes.

Pourquoi:

- les domaines partagent beaucoup de transactions;
- la finance depend des eleves, inscriptions, annees et utilisateurs;
- une petite equipe exploite plus facilement un seul service;
- les frontieres de modules permettront une extraction future si elle devient utile.

Les microservices ne sont pas justifies au stade actuel.

### ADR-002 - FSD pragmatique pour le frontend

Le frontend utilise les principes Feature-Sliced Design, avec adaptation a TanStack Router:

```text
app -> routes -> pages -> widgets -> features -> entities -> shared
```

`routes` est une couche technique TanStack, pas une couche metier FSD. Les fichiers de route restent minces et importent une page ou un layout.

Le terme "pragmatique" signifie:

- pas de migration massive de tous les fichiers;
- pas de dossier cree sans besoin reel;
- pas de `index.ts` global qui masque les dependances;
- les couches FSD sont appliquees aux modules migres vers l'API;
- `packages/ui` reste le design system partage du monorepo.

### ADR-003 - Tranches verticales

Le backend ne sera pas construit entierement avant le frontend. Chaque lot livre un parcours reel de bout en bout.

Exemple `roles`:

```text
migration/seed permissions
  -> service RBAC
  -> endpoints roles
  -> tests tenancy/permissions
  -> entity role frontend
  -> features create/update/delete role
  -> page settings roles
  -> tests UI
```

### ADR-004 - Contrats API comme frontiere

Le frontend ne doit pas importer les models Lucid ni les services backend. Tuyau fournit les contrats HTTP types.

`packages/shared` contient uniquement:

- valeurs metier pures et stables;
- types independants du transport et de la base;
- fonctions pures partageables;
- enums/constants qui ont la meme signification partout.

Il ne contient pas:

- DTO HTTP generes;
- composants React;
- models Lucid;
- acces a `window`, AdonisJS ou PostgreSQL.

### ADR-005 - Source de verite des etats

| Nature                            | Source / outil                          |
| --------------------------------- | --------------------------------------- |
| Donnees serveur                   | PostgreSQL via API et TanStack Query    |
| Session et contexte ecole         | `/auth/context`, charge au SSR          |
| Filtres partageables              | Search params TanStack Router           |
| Etat de formulaire                | Etat local ou abstraction de formulaire |
| Etat visuel du shell              | Provider UI local                       |
| Theme/langue avant connexion      | Cookie SSR                              |
| Theme/langue utilisateur connecte | Profil backend puis cookie SSR          |
| Offline futur                     | Outbox explicite, pas cache Query seul  |

### ADR-006 - Tenancy obligatoire

Toute route metier authentifiee doit disposer d'un contexte tenant resolu et valide. Le client ne choisit jamais librement un `schoolId` dans le body d'une mutation.

Le contexte contient:

- user;
- school;
- membership;
- role;
- permissions;
- scopes de sections/classes;
- requestId;
- source de la requete.

### ADR-007 - Modules metier, pas modules techniques globaux

Les deux applications sont organisees d'abord par domaine:

- identity;
- tenancy;
- onboarding;
- access/RBAC;
- settings;
- academics;
- staff;
- students;
- guardians;
- enrollments;
- billing;
- cash;
- payments;
- reporting;
- audit;
- sync.

`finance` ne doit pas devenir un dossier geant. Il est divise entre facturation, caisse et paiements, avec des contrats explicites.

## 3. Dependances fonctionnelles

```text
identity
  -> tenancy
      -> onboarding
      -> access/RBAC
          -> settings
          -> academics -> staff
                       -> students -> guardians -> enrollments
                                      enrollments -> billing
                                      billing -> cash -> payments
                                      payments -> reporting

audit observe tous les domaines
sync vient apres stabilisation des domaines critiques
```

`onboarding` orchestre temporairement plusieurs domaines mais ne les possede pas. Il appelle les cas d'usage de tenancy, settings, academics et access sans dupliquer leurs donnees.

## 4. Conventions communes

- UUID pour les identifiants exposes et synchronisables.
- Dates stockees en UTC; timezone de l'ecole appliquee a l'affichage et aux regles locales.
- Montants financiers en entiers, jamais en `float` JavaScript ou SQL.
- Codes d'erreur API stables et traduits par le frontend.
- Pagination, tri et filtres executes cote serveur sur les listes metier.
- Aucun acces DB dans un controller.
- Aucun appel API brut dans un composant visuel.
- Aucun texte utilisateur nouveau sans cle i18n.
- Aucune nouvelle route metier sans test de permission et de tenancy.

## 5. Ce que l'on ne fait pas maintenant

- microservices;
- event sourcing complet;
- repository generique pour chaque model;
- Redux/store global pour les donnees API;
- package partage contenant tous les DTO;
- implementation complete de la sync avant la finance stable;
- reecriture globale des 142 routes existantes.
