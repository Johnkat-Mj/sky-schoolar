# Architecture backend API

## 1. Choix: monolithe modulaire oriente domaines

L'API AdonisJS reste une application unique, organisee par modules fonctionnels. Chaque module possede ses cas d'usage, son modele et ses adaptateurs HTTP.

La cible est une architecture en trois zones par module:

```text
module/
  domain/
  application/
  infrastructure/
```

Cette separation est appliquee proportionnellement a la complexite. Un petit CRUD de reference peut rester simple. Un paiement ou une cloture de caisse doit isoler clairement ses regles.

## 2. Structure cible

```text
apps/api/app/
  core/
    http/
    errors/
    database/
    observability/
  identity/
    domain/
    application/
    infrastructure/
  tenancy/
  onboarding/
  access/
  settings/
  academics/
  staff/
  students/
  guardians/
  enrollments/
  billing/
  cash/
  payments/
  reporting/
  audit/
  sync/
```

Exemple detaille:

```text
access/
  domain/
    permission_keys.ts
    access_scope.ts
  application/
    services/
      invite_member_service.ts
      update_role_service.ts
    dto/
  infrastructure/
    http/
      users_controller.ts
      roles_controller.ts
      validators/
      transformers/
    persistence/
      membership.ts
      role.ts
      permission.ts
```

Les models Lucid sont de l'infrastructure de persistance. Les controllers et validators sont des adaptateurs HTTP. Les services applicatifs orchestrent les cas d'usage.

## 3. Responsabilites

### Domain

Contient les invariants purs:

- statuts et transitions valides;
- value objects utiles;
- calculs metier;
- erreurs metier;
- politiques pures;
- aucun `HttpContext`;
- aucun acces direct a PostgreSQL.

Il n'est pas necessaire de creer une classe pour chaque concept. Des fonctions pures et types TypeScript sont suffisants quand ils expriment bien la regle.

### Application

Contient les cas d'usage:

- cree ou modifie plusieurs entites;
- ouvre les transactions;
- appelle permissions et audit;
- garantit l'idempotence;
- retourne un resultat metier stable;
- ne depend pas des details HTTP.

### Infrastructure

Contient:

- controllers;
- validators VineJS;
- transformers;
- models Lucid;
- queries/repositories specialises;
- mail, stockage, files et services externes.

## 4. Flux HTTP cible

```text
request
  -> requestId middleware
  -> auth middleware
  -> active school middleware
  -> permission middleware
  -> validator
  -> controller mince
  -> application service
  -> transaction / persistence
  -> audit
  -> transformer
  -> response
```

Le controller:

- lit params et contexte;
- valide le payload;
- appelle un cas d'usage;
- choisit le statut HTTP;
- transforme la reponse.

Il ne contient pas de requetes complexes ni de regles metier.

## 5. Contexte tenant

Un type unique est construit par middleware:

```ts
interface SchoolContext {
  userId: string
  schoolId: string
  membershipId: string
  roleId: string | null
  permissions: ReadonlySet<PermissionKey>
  sectionScope: AccessScope
  classScope: AccessScope
  requestId: string
  source: 'web' | 'desktop' | 'sync' | 'system'
}
```

Regles:

- pas de fallback silencieux vers la premiere ecole sur une route metier;
- l'ecole active doit etre explicite et appartenir a l'utilisateur;
- chaque query tenant recoit le contexte ou son `schoolId` issu du contexte;
- une relation fournie par le client est reverifiee dans la meme ecole;
- les scopes sections/classes sont appliques aux lectures et mutations;
- une route systeme cross-tenant utilise un contexte distinct et audite.

## 6. Autorisation

Les permissions utilisent des constantes typees:

```text
settings.read
settings.update
users.read
users.manage
roles.read
roles.manage
academics.read
academics.manage
students.read
students.manage
payments.collect
payments.void
cash.open
cash.close
reports.read
```

Trois niveaux:

1. permission de module/action;
2. scope d'acces section/classe;
3. politique de ressource, par exemple ne pas retirer le dernier owner.

Le frontend utilise les permissions pour l'UX. L'API les verifie toujours.

## 7. Transactions et finance

Toute operation financiere critique passe par un service applicatif transactionnel.

Exemple de collecte:

```text
verifier membership et permission
  -> verifier session de caisse ouverte
  -> verrouiller numero de recu/sequence
  -> verifier frais et soldes
  -> figer taux de change
  -> creer payment
  -> creer tenders
  -> creer allocations
  -> creer mouvements de compte
  -> creer audit event
  -> commit
```

Regles:

- montants en entiers;
- contraintes SQL sur les valeurs positives et unicites;
- pas de suppression d'un paiement comptabilise;
- annulation par operation compensatoire;
- numero de recu alloue atomiquement;
- cle d'idempotence sur les mutations critiques;
- verrouillage SQL lorsque la concurrence peut casser un solde ou une sequence.

## 8. Modeles, queries et repositories

Lucid reste l'outil par defaut.

- model Lucid pour persistance et relations simples;
- query object pour listes, recherche, scopes et reporting;
- repository uniquement lorsqu'il isole une persistence complexe ou facilite un vrai test de domaine;
- pas de repository generique CRUD;
- les services applicatifs ne construisent pas des requetes HTTP-dependent.

## 9. API HTTP

Convention recommandee:

```text
/auth/*
/profile/*
/schools
/context
/settings/*
/academic-years
/sections
/levels
/classes
/staff
/students
/guardians
/enrollments
/fees
/cash-sessions
/payments
/reports/*
```

Les URLs HTTP ne doivent pas reproduire obligatoirement les URLs frontend. `/settings/users` peut rester temporairement pour compatibilite, mais les contrats sont classes par ressource et cas d'usage.

Listes:

- pagination curseur ou page selon besoin;
- filtres valides avec VineJS;
- tri en liste blanche;
- reponse stable avec `data` et `meta`;
- limites maximales imposees par l'API.

Erreurs:

```json
{
  "code": "ACCESS_ROLE_NOT_IN_SCHOOL",
  "message": "The selected role is not available in this school.",
  "details": {
    "field": "roleId"
  },
  "requestId": "..."
}
```

Le message serveur sert au diagnostic. Le frontend traduit principalement le `code`.

## 10. Authentification et sessions

Priorites:

- session cookie securisee;
- CSRF active pour les mutations navigateur;
- login staff par email;
- identite parent modelisee explicitement;
- invitation staff par jeton hash, usage unique et expiration;
- verification email si necessaire au parcours;
- reset de mot de passe par jeton court;
- revocation/listing des sessions;
- rate limiting login/reset/invitation;
- rotation ou invalidation de session apres changement sensible.

Le mot de passe initial partage doit disparaitre avant branchement du frontend.

## 11. Audit et evenements

Une table d'audit minimale est introduite avant les premiers modules sensibles:

- schoolId;
- actorUserId;
- action;
- entityType/entityId;
- before/after ou metadata ciblee;
- requestId;
- source;
- date;
- adresse/appareil si pertinent.

Les evenements metier internes servent a decoupler notifications et projections, mais ne remplacent pas les transactions principales. Une outbox transactionnelle sera ajoutee avant la synchronisation ou les integrations fiables.

## 12. Tests backend

### Unitaires

- transitions de statut;
- calculs financiers;
- allocations et arrondis;
- politiques pures.

### Fonctionnels

- auth/session/CSRF;
- isolation de deux ecoles;
- permission refusee/accordee;
- validation payload;
- pagination et filtres;
- transactions et rollback.

### Integration PostgreSQL

- contraintes et cles etrangeres;
- concurrence sur numero de recu;
- idempotence paiement;
- migrations depuis une base vide.

La commande de test doit echouer si aucune suite n'est executee.

## 13. Ordre des migrations de structure

1. identity et invitations;
2. tenancy/context;
3. onboarding state et orchestration;
4. access/RBAC durci;
5. audit minimal;
6. settings;
7. academics et school years;
8. staff;
9. students/guardians/enrollments;
10. billing;
11. cash;
12. payments/receipts;
13. reporting;
14. sync metadata/outbox.

## 14. Definition de fin backend

Une tranche backend est terminee lorsque:

- migration up/down validee;
- contraintes SQL presentes;
- contexte tenant obligatoire;
- permission et politiques testees;
- validator couvre toutes les entrees;
- controller reste mince;
- service transactionnel lorsque necessaire;
- transformer/contrat stable;
- code d'erreur documente;
- tests positifs, negatifs et cross-tenant passent;
- registry Tuyau regeneree.
