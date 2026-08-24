# Contrats API et integration front

## Format general

Les routes API doivent rester simples, previsibles et consommables via Tuyau.

Conventions:

- JSON uniquement pour les endpoints applicatifs;
- validation VineJS sur toutes les mutations;
- pagination explicite sur les listes;
- codes d'erreur stables;
- transformers pour stabiliser les payloads front.

## Auth

Endpoints existants:

- `POST /register`;
- `POST /login`;
- `POST /invitations/accept`;
- `POST /logout`;
- `GET /me`;
- `GET /is-authenticated`;
- `PATCH /profile`;
- `GET /profile/sessions`;
- `DELETE /profile/sessions/:sessionId`;
- `POST /profile/sessions/revoke-others`.

Endpoints a ajouter:

- `PATCH /profile/password`.

Endpoint ajoute dans la premiere tranche:

- `GET /auth/context`: retourne `user`, `school`, `membership` et `permissions` pour l'ecole active.

Toutes les routes tenant-aware exigent le header `x-school-id`. L'API ne choisit jamais une ecole implicitement. Le middleware verifie que l'utilisateur possede un membership actif pour cette ecole avant d'executer le controle de permission.

Une erreur metier suit ce format stable:

```json
{
  "code": "TENANCY_SCHOOL_REQUIRED",
  "message": "An active school is required for this request.",
  "details": { "header": "x-school-id" },
  "requestId": "a-request-id"
}
```

Le client peut fournir `x-request-id`; sinon l'API en genere un et le retourne aussi dans le header de reponse.

Le catalogue complet des codes, leurs statuts HTTP et la configuration CSRF sont
documentes dans [Codes d'erreur API](./06-codes-erreur-api.md).

### Front profil

`/profile` consomme `GET /me` avec TanStack Query et persiste les seuls champs
exposes par `PATCH /profile`: `fullName`, `locale` (`fr|en|sw|ln`) et
`avatarUrl`. L'e-mail est affiche en lecture seule. Le frontend ne simule plus
la sauvegarde d'un telephone ou d'un fuseau horaire absents du contrat.

Apres mutation, la query utilisateur est remplacee par la reponse serveur et
les contextes d'ecole sont invalides afin que le nom, l'avatar et la locale se
propagent au shell. Les parcours mot de passe, changement d'e-mail et 2FA
restent hors de ce contrat.

### Sessions serveur

L'authentification staff utilise un store de session serveur (`SESSION_DRIVER=database`)
et une table PostgreSQL `sessions`. Le cookie ne contient plus le payload complet:
il ne transporte qu'un identifiant de session, que l'API peut revoquer cote serveur.

Une table applicative `user_sessions` trace les connexions par utilisateur pour
permettre:

- `GET /profile/sessions`: lister les sessions actives du compte courant;
- `DELETE /profile/sessions/:sessionId`: revoquer une session precise;
- `POST /profile/sessions/revoke-others`: revoquer toutes les autres sessions du
  compte courant.

Les revocations marquent la session comme invalidee et le middleware global de
l'API vide l'authentification associee a la prochaine requete. Un cookie vole
avant logout devient donc inutilisable apres revocation.

### Front sessions

Le frontend `/profile/sessions` est branche avec TanStack Query et Tuyau sur:

- `GET /profile/sessions` pour afficher les sessions actives;
- `DELETE /profile/sessions/:sessionId` pour revoquer une session ciblee;
- `POST /profile/sessions/revoke-others` pour revoquer le reste des sessions.

La reponse de liste reste stable: chaque ligne expose `id`, `sessionId`,
`ipAddress`, `userAgent`, `lastSeenAt`, `expiresAt`, `revokedAt` et l'indicateur
`isCurrent`. Les dates sont serialisees en ISO par le controller. L'entity
frontend mappe explicitement le user-agent vers des libelles de presentation,
mais ne devine pas la session courante a partir des cookies.

## Tenancy

Routes cible:

- `GET /schools`;
- `POST /schools`;
- `GET /schools/active`;
- `POST /schools/:id/switch`;
- `GET /settings/context`.

`/settings/context` doit retourner tout ce dont le front a besoin pour initialiser l'app:

```json
{
  "school": {},
  "membership": {},
  "permissions": [],
  "branding": {},
  "finance": {},
  "receipt": {}
}
```

## Settings

Implementees (Lot B2), toutes protegees par `auth` + `schoolContext` +
`settings.read`/`settings.update`:

- `GET /settings/identity`, `PATCH /settings/identity`;
- `GET /settings/branding`, `PATCH /settings/branding`;
- `GET /settings/receipts`, `PATCH /settings/receipts`;
- `GET /settings/finance`, `PATCH /settings/finance`;
- `GET /settings/currencies`, `POST /settings/currencies`,
  `PATCH /settings/currencies/:currencyId`, `DELETE /settings/currencies/:currencyId`;
- `GET /settings/financial-accounts`, `POST /settings/financial-accounts`,
  `PATCH /settings/financial-accounts/:accountId`,
  `DELETE /settings/financial-accounts/:accountId`.

Ces routes utilisent toujours l'ecole active resolue depuis `x-school-id`. Le front ne doit pas dupliquer `schoolId` dans les payloads.

Branding, recus et finance sont crees a la premiere lecture (`firstOrCreate`)
avec les memes valeurs par defaut que la migration: aucune mutation front n'est
necessaire pour qu'un `GET` reponde 200 juste apres la creation de l'ecole.

### Identite ecole

`school.country` est un code ISO-3166 alpha-2 (`CD`, pas
"Republique democratique du Congo") et `school.defaultLocale` est l'enum
`fr|en|sw|ln` (pas un libelle affichable comme "Français"). Le mock frontend
actuel (`data/school-settings.ts`) utilise du texte libre pour ces deux champs:
un mapping cote frontend sera necessaire au branchement, il n'est pas fait
dans ce lot.

### Devises

La devise de base de l'ecole (`school.baseCurrency`) est provisionnee
paresseusement dans la table `currencies` au premier acces (lecture des
devises, ou creation d'un compte financier qui la reference) plutot qu'a la
creation de l'ecole. Elle ne peut ni etre desactivee ni supprimee
(`SETTINGS_CURRENCY_BASE_IMMUTABLE`).

### Comptes financiers

`isDefault` n'est pas une colonne sur `financial_accounts`: c'est
`school_finance_settings.default_account_id` qui fait foi, et l'API le
derive par comparaison d'id a la serialisation. Le compte par defaut ne peut
etre ni desactive ni supprime (`SETTINGS_FINANCIAL_ACCOUNT_DEFAULT_FORBIDDEN`).
Le premier compte cree pour une ecole devient automatiquement le compte par
defaut. La devise d'un compte doit deja exister et etre active dans les
devises de l'ecole, sinon `SETTINGS_FINANCIAL_ACCOUNT_CURRENCY_UNKNOWN`.

`school_finance_settings.default_account_id` fourni par le client est
revérifié dans l'ecole active avant d'etre accepte
(`SETTINGS_DEFAULT_ACCOUNT_NOT_IN_SCHOOL` sinon), meme pattern que
`RbacService.resolveRoleId`.

### Champs reportes

- `SchoolBrandingSettings.domainStatus` (front) devient
  `school_branding_settings.domain_status`, mais reste pilote serveur: le
  client ne peut pas le forcer a `verified` via `PATCH /settings/branding`.
  La verification de domaine reelle n'est pas implementee dans ce lot.
- L'upload de logo (fichier) n'est pas implemente: seul `logoUrl` (chaine)
  est accepte. Le flux d'upload avec validation est prevu Phase 4 de la
  roadmap synchronisee, pas dans ce lot.
- `ReceiptSettings.nextNumber` est un compteur simple, pas encore alloue de
  facon transactionnelle/atomique: la numerotation de recu fiable pour la
  collecte de paiements reste un sujet de la Phase Facturation/Caisse.

## Users, roles et permissions

Routes cible:

- `GET /settings/users`;
- `POST /settings/users/invite`;
- `POST /invitations/accept`;
- `POST /settings/users/invitations/:invitationId/revoke`;
- `POST /settings/users/invitations/:invitationId/resend`;
- `PATCH /settings/users/:membershipId`;
- `DELETE /settings/users/:membershipId`;
- `GET /settings/roles`;
- `POST /settings/roles`;
- `PATCH /settings/roles/:id`;
- `DELETE /settings/roles/:id`;
- `GET /settings/permissions`;
- `PATCH /settings/roles/:id`, avec `permissionIds` optionnel.

Les `permissionIds` recus sur creation ou modification de role sont verifies
contre le catalogue global avant association. Un id inconnu refuse toute la
mutation avec `RBAC_PERMISSION_NOT_FOUND`.

Une ecole doit conserver au moins un membership `active` avec le role systeme
`owner`. L'API refuse donc:

- de changer le role du dernier owner actif;
- de desactiver le dernier owner actif.

Scopes d'acces par membre:

```json
{
  "sectionScope": "all",
  "sectionIds": [],
  "classScope": "selected",
  "classIds": ["uuid-classe"]
}
```

Valeurs possibles:

- `all`: acces a toutes les sections/classes;
- `selected`: acces uniquement aux IDs fournis;
- `none`: aucun acces sur cette dimension.

### Invitations

`POST /settings/users/invite` cree:

- un user si l'email n'existe pas encore;
- un membership `pending`;
- une invitation a token aleatoire, stockee uniquement sous forme de hash;
- une date d'expiration.

La reponse HTTP retourne le membership serialise, jamais le token brut ni le
hash. Le token brut est reserve au futur service d'envoi email.

Acceptation:

```http
POST /invitations/accept
```

Payload:

```json
{
  "token": "raw-token-from-email",
  "password": "NewPassword123!",
  "passwordConfirmation": "NewPassword123!"
}
```

Effets:

- verifie que l'invitation existe;
- refuse une invitation expiree, revoquee ou deja utilisee;
- definit le mot de passe initial;
- active le membership;
- marque l'invitation comme acceptee.

Le mot de passe initial partage est interdit.

Revocation et renvoi:

- `POST /settings/users/invitations/:invitationId/revoke` marque une invitation
  comme revoquee;
- `POST /settings/users/invitations/:invitationId/resend` genere un nouveau
  token et une nouvelle expiration.

Ces deux routes exigent l'ecole active et `users.manage`. Le renvoi retourne
uniquement `invitationId`, `expiresAt` et `resent`; le token brut reste reserve
au futur mailer.

Les changements d'acces sensibles sont audites:

- invitation d'un membre;
- acceptation, revocation et renvoi d'invitation;
- modification ou desactivation d'un membership;
- creation, modification et suppression de role.

## Academic

Implementees (Lot B3), toutes protegees par `auth` + `schoolContext` +
`academics.read`/`academics.manage`:

- `GET/POST /academic-years`, `PATCH /academic-years/:yearId`,
  `POST /academic-years/:yearId/activate`;
- `GET/POST /sections`, `PATCH/DELETE /sections/:sectionId`;
- `GET/POST /levels` (filtrable par `?sectionId=`), `PATCH/DELETE /levels/:levelId`;
- `GET/POST /class-options`, `PATCH/DELETE /class-options/:optionId`;
- `GET/POST /classes` (filtrable par `?schoolYearId=&sectionId=&levelId=`),
  `PATCH/DELETE /classes/:classId`.

Une seule annee scolaire peut etre `active` par ecole (index unique partiel).
Activer une annee cloture automatiquement l'annee precedemment active dans la
meme transaction, `POST .../activate` ne demande donc jamais de desactiver
l'ancienne annee au prealable.

Une classe reference `schoolYearId`, `sectionId` et `levelId`: le niveau doit
appartenir a la section fournie (`ACADEMICS_LEVEL_NOT_IN_SECTION` sinon), et
les trois references sont revérifiées dans l'ecole active avant ecriture.

### Durcissement des scopes RBAC (audit 2026-08-15, point 5.5)

`membership_section_accesses.section_id` et `membership_class_accesses.class_id`
etaient des UUID libres sans contrainte, faute de tables `sections`/`classes`.
Depuis ce lot:

- `RbacService.syncAccesses` revérifie chaque id fourni contre `sections`/`classes`
  de l'ecole active avant d'ecrire (codes `RBAC_SECTION_NOT_IN_SCHOOL`,
  `RBAC_CLASS_NOT_IN_SCHOOL`), meme logique que `resolveRoleId` pour les roles;
- les deux tables de jonction portent desormais une contrainte `FOREIGN KEY`
  vers `sections`/`classes` en filet de securite.

### Champs reportes

- `AcademicSection.icon` et `ClassOption.color` ne sont pas persistes: ce
  sont des jetons de presentation, a deriver cote frontend depuis `code`/`id`
  une fois l'ecran branche (categorie "Presentation" du guide d'implementation).
- `AcademicClass.enrolled` et `SchoolYear.students/classes/enrollments`
  (comptages) ne sont pas encore exposes: ils dependent des modules
  `students`/`enrollments`, non construits dans ce lot.
- `AcademicClass.headTeacherName` reste une chaine libre, pas une FK vers un
  membre du staff: le module `staff` existe desormais (voir plus bas) mais
  cette liaison n'a pas ete retenue dans ce lot pour eviter de faire deriver
  un changement de schema academics d'un lot cense porter sur staff. Une
  tranche future pourra faire de `AcademicClass.headTeacherId` une FK vers
  `staff_members`.
- `SchoolYear.timeline` (journal d'evenements affiche cote front) n'est pas
  implemente: `audit_logs` couvre deja la tracabilite des mutations, un flux
  dedie pourra le remplacer plus tard si necessaire.

## Staff

Implementees, protegees par `auth` + `schoolContext` + `staff.read`/`staff.manage`
(permissions ajoutees au catalogue, absentes du catalogue cible initial):

- `GET/POST /staff`, `PATCH/DELETE /staff/:staffMemberId`;
- `POST /staff/:staffMemberId/assignments`,
  `DELETE /staff/:staffMemberId/assignments/:assignmentId`.

`userId` (optionnel) lie un membre du personnel a un compte de connexion reel.
Contrairement au mock frontend qui accepte une chaine libre `userAccount`, ce
champ doit etre un UUID d'un utilisateur ayant un membership `active` dans
l'ecole active (`STAFF_USER_NOT_IN_SCHOOL` sinon), et un utilisateur ne peut
etre lie qu'a un seul membre du personnel (`STAFF_USER_ALREADY_LINKED`). Le
frontend devra remplacer son champ texte par une recherche/selection
d'utilisateur au branchement.

Les affectations (`assignments`) sont minimales: `label`/`scope` restent du
texte libre, pas de FK vers `sections`/`classes`/`courses` dans cette tranche
(certaines affectations, ex. caisse ou accueil, ne sont pas academiques).

## Students, guardians and enrollments

Implementees, protegees par `auth` + `schoolContext` +
`students.read`/`students.manage` (pas de permission dediee: guardians et
enrollments sont traites comme des sous-domaines de `students`, alignes sur
le catalogue cible qui ne liste pas de permission separee pour eux):

- `GET /students` (filtrable par `?search=`, nom/prenom/matricule),
  `GET /students/:studentId`, `POST /students`, `PATCH /students/:studentId`;
- `POST /students/:studentId/guardians` (lien), `PATCH .../guardians/:guardianId`,
  `DELETE .../guardians/:guardianId`;
- `GET /guardians` (filtrable par `?search=`), `GET /guardians/:guardianId`,
  `POST /guardians`, `PATCH /guardians/:guardianId`, `DELETE /guardians/:guardianId`;
- `GET /enrollments` (filtrable par `?schoolYearId=&studentId=&status=`),
  `POST /enrollments`, `PATCH /enrollments/:enrollmentId`,
  `POST /enrollments/:enrollmentId/transition`.

### Lien eleve/tuteur

Un eleve peut avoir plusieurs tuteurs (`student_guardians`), chacun avec une
`relation` (texte libre: Mère, Père, Tante...) et un `isPrimary`. Un seul
tuteur primaire par eleve (index unique partiel): lier un nouveau tuteur en
`isPrimary: true` retire automatiquement le statut de l'ancien, dans la meme
transaction.

### Compte parent

`guardians.userId` (optionnel) fonctionne comme `staff_members.userId`: doit
etre un utilisateur avec un membership `active` dans l'ecole active
(`GUARDIAN_USER_NOT_IN_SCHOOL` sinon), unique par tuteur
(`GUARDIAN_USER_ALREADY_LINKED`). Aucun portail parent n'est construit dans
cette tranche: seul le lien de donnees existe.

### Cycle de vie d'une inscription

`POST /enrollments` cree toujours une inscription en statut `draft`, liee a
un eleve **deja existant** (`studentId`), une annee scolaire et une classe
appartenant a cette meme annee (`ENROLLMENT_CLASS_NOT_IN_SCHOOL` sinon). Un
eleve ne peut avoir qu'une inscription par annee scolaire
(`ENROLLMENT_ALREADY_EXISTS_FOR_YEAR`).

Transitions via `POST /enrollments/:id/transition` avec `{ "action": "..." }`:

```text
draft -> pending    (submit)
pending -> validated (validate)
draft|pending|validated -> rejected (reject)
validated -> active  (activate)
```

Toute autre transition echoue avec `ENROLLMENT_INVALID_TRANSITION`. Il n'y a
pas de retour arriere automatique: `reject` est la seule sortie negative.

### Champs reportes

- Le formulaire public d'inscription (portail parent, sans authentification,
  token de suivi) n'est pas implemente: `POST /enrollments` est une route
  staff authentifiee. Le cas "nouveau prospect sans dossier eleve" (creation
  simultanee eleve + inscription) est reporte a une tranche dediee au
  formulaire public.
- `documents` (upload et statut par piece) et `timeline` (journal d'evenements
  affiche cote front) ne sont pas implementes: `audit_logs` couvre deja la
  tracabilite des mutations; l'upload de documents suit le meme sort que le
  logo d'ecole (Lot B2), reporte a une tranche de gestion de fichiers.
- `previousSchool`/`transferReason` (cas des transferts) et la detection de
  doublon (`duplicateWarning`) ne sont pas persistes.
- `Student.balance`/`recentPayments`/`attendanceRate` dependent des modules
  `billing`/`payments`/`attendance`, non construits.
- `Student.syncStatus` (mock) est un concept client/offline, sans equivalent
  serveur: il n'a pas de colonne backend.

## Facturation (fee types, assignments, echeances, reductions, ledger)

Implementees, protegees par `auth` + `schoolContext` + `finance.read`/`finance.manage`:

- `GET/POST /fee-types`, `PATCH /fee-types/:feeTypeId`;
- `POST /fee-types/:feeTypeId/assignments`, `PATCH /fee-assignments/:assignmentId`;
- `POST /fee-types/:feeTypeId/schedule`, `PATCH /fee-schedule-entries/:entryId`;
- `POST /fee-types/:feeTypeId/discounts`, `PATCH /fee-discounts/:discountId`,
  `POST /fee-discounts/:discountId/grant`, `DELETE /fee-discounts/:discountId/grant/:studentId`;
- `GET /students/:studentId/fee-ledger` (calcule, lecture seule).

Aucune route `DELETE` sur `fee-types`/`fee-assignments`/`fee-schedule-entries`/
`fee-discounts`: retirer une configuration se fait par `active: false`, meme
convention que les devises (Lot B2). Seule l'octroi d'une reduction a un
eleve peut etre revoque (`DELETE .../grant/:studentId`), puisque c'est un
simple lien, pas une configuration.

### Montants

Tous les montants (`defaultAmountMinor`, `amountMinor`, `value` d'une
reduction fixe) sont des entiers en unite mineure de la devise, jamais des
flottants. Le contrat API n'accepte et ne renvoie que des entiers: la
conversion `montant affiche <-> montant mineur` (`* 10^decimals` de la
devise, cf `currencies.decimals` du Lot B2) est une responsabilite frontend,
pas backend.

### Devise et provisionnement paresseux

`fee_types.currency` doit deja exister et etre active dans les devises de
l'ecole (`FEE_TYPE_CURRENCY_UNKNOWN` sinon), meme verification que pour
`financial_accounts.currency`. La devise de base est provisionnee au besoin
(`SettingsService.ensureBaseCurrency`, desormais publique et appelee par
`BillingService`) plutot que de dupliquer cette logique.

### Portee d'une affectation

Une `fee_assignment` cible soit toute l'ecole (`scope: "school"`, `classId`
interdit), soit une classe precise (`scope: "class"`, `classId` obligatoire
et revérifié dans l'ecole active). Au plus une affectation `school` et une
affectation par classe par frais (index uniques partiels,
`FEE_ASSIGNMENT_ALREADY_EXISTS` sinon).

### Ledger eleve (calcule, pas de table dediee)

`GET /students/:studentId/fee-ledger` retourne, pour l'annee de l'inscription
`active` de l'eleve, une ligne par entree d'echeancier des frais qui
s'appliquent a sa classe (`scope: "school"` ou `scope: "class"` avec sa
classe). Sans inscription active, la reponse est un tableau vide.

Chaque ligne contient `dueAmountMinor` (montant de l'affectation, pas celui
de l'echeancier: l'echeancier porte la date, l'affectation porte le montant
reel pour cette classe), `discountAmountMinor` et `netDueAmountMinor` (apres
reduction active de l'eleve), et un `status` reduit a
`waived | due | payable` — pas de `paid`/`partial`/`blocked`: ces statuts
exigent des montants de paiement reels, absents tant que le module
`payments` n'existe pas.

### Champs reportes

- Le formulaire d'inscription public et l'upload de documents restent hors
  perimetre (voir section precedente); il en va de meme ici pour tout ce qui
  necessiterait des paiements reels.
- `FeeAssignment.studentsCount`/`collectedAmount`/`expectedAmount` (mock) ne
  sont pas exposes: `collectedAmount` exige le module `payments`;
  `studentsCount`/`expectedAmount` sont calculables via les inscriptions
  actives mais reportes pour rester dans le perimetre de ce lot.
- `FeeScheduleEntry.status` (mock: upcoming/due/closed) n'est pas persiste:
  seul le ledger calcule un statut, et uniquement pour un eleve donne (le
  statut d'une echeance seule, hors contexte eleve, n'a pas de sens sans
  reduction ni paiement).
- La derogation riche du mock (`approvedBy`, `expiresAt`,
  `allowsNextPeriods`, montant couvert par periode) est simplifiee a
  `fee_discounts` + `student_fee_discounts`: une reduction nommee
  (pourcentage ou montant fixe) octroyee ou non a un eleve, sans expiration
  ni ciblage par periode. Une tranche future pourra enrichir ce modele si le
  besoin se confirme.

## Caisse et paiements

Implementees. Sessions de caisse protegees par `cash.open`/`cash.close`,
paiements par `payments.collect`/`payments.void`, lecture par `finance.read`:

- `GET/POST /cash-sessions`, `POST /cash-sessions/:sessionId/confirm`,
  `POST /cash-sessions/:sessionId/close`;
- `GET /payments` (filtrable par `?studentId=&cashSessionId=`),
  `GET /payments/:paymentId`, `GET /payments/:paymentId/receipt`,
  `POST /cash-sessions/:sessionId/payments`, `POST /payments/:paymentId/void`.

Perimetre volontairement resserre a ce que docs/work-plan/03-architecture-backend.md
§7 exige explicitement (ouverture/confirmation/cloture de caisse, paiements
multi-frais/multi-devise, tenders et allocations, taux geles, recus
atomiques, annulation compensatoire, idempotence). Le cashbook general
(depenses, virements entre comptes, solde de compte courant) n'est pas
construit dans ce lot: voir "Champs reportes" plus bas.

### Cycle de vie d'une session

```text
POST /cash-sessions          -> pending_confirmation
POST .../confirm             -> open      (seul le caissier assigne peut confirmer)
POST .../close                -> closed    (comptage physique par devise, ecart calcule)
```

Un compte financier ne peut avoir qu'une session non cloturee a la fois
(index unique partiel, `CASH_SESSION_ACCOUNT_BUSY` sinon). Seul le caissier
assigne (`cashierUserId`, verifie contre un membership actif au moment de
l'ouverture) peut confirmer sa session ou y encaisser un paiement
(`CASH_SESSION_WRONG_CASHIER` sinon) — une regle de discipline de caisse
delibree, pas une limitation technique.

### Collecte d'un paiement

`POST /cash-sessions/:sessionId/payments` suit exactement la sequence de
docs/work-plan/03-architecture-backend.md §7, dans une seule transaction:

1. verrouille la session (`SELECT ... FOR UPDATE`) et verifie qu'elle est
   `open` et que l'appelant est bien le caissier assigne;
2. si `idempotencyKey` correspond a un paiement deja cree pour cette ecole,
   le renvoie tel quel sans rien creer (protection contre un double clic ou
   un retry reseau, pas de double encaissement);
3. pour chaque `tender`, verifie la devise et fige son taux
   (`currencies.rate_to_base` au moment du paiement, jamais recalcule
   ensuite), puis convertit vers la devise de base de l'ecole en tenant
   compte des `decimals` des deux devises;
4. refuse si la somme des `allocations` depasse la somme des tenders
   convertis (`PAYMENT_ALLOCATION_EXCEEDS_TENDERED`);
5. verrouille `school_receipt_settings` (`FOR UPDATE`) et alloue le numero
   de recu suivant (`{prefix}-{annee}-{sequence sur 6 chiffres}`) avant de
   l'incrementer, pour qu'une collecte concurrente ne puisse jamais recevoir
   le meme numero;
6. cree le paiement, les tenders et les allocations, audite, valide.

`totalTenderedMinor`, `totalAllocatedMinor` et `changeMinor` ne sont pas des
colonnes: calcules a la serialisation a partir des tenders/allocations
charges, pour ne jamais diverger des lignes reelles.

### Reçu

`GET /payments/:paymentId/receipt` genere une projection tenant-aware depuis
le paiement persiste, l'eleve, l'ecole et `school_receipt_settings`. La reponse
contient le numero, les totaux, tenders, allocations et options de presentation.
Elle ne recalcule jamais les taux ni les allocations a partir d'entrees UI.

### Annulation

`POST /payments/:paymentId/void` ne supprime jamais un paiement: il passe
`status` a `voided` avec une raison, tenders et allocations restant intacts
comme historique. Un paiement deja annule ne peut pas l'etre a nouveau
(`PAYMENT_ALREADY_VOIDED`). Le ledger eleve (Lot Facturation) exclut les
paiements `voided` de ses sommes, donc annuler rouvre immediatement la ligne
correspondante.

### Champs reportes

- Le cashbook general (`cashbook.ts` du mock: depenses, depots hors paiement
  eleve, virements entre comptes, solde courant d'un compte) n'est pas
  implemente: seuls les mouvements lies a un paiement eleve existent, sous
  forme de `payment_tenders`, pas d'un grand livre de compte dedie.
- Le solde d'un compte financier n'est pas une colonne persistee ni
  calculee dans ce lot: aucune API ne l'expose encore.
- `PaymentStatus` du mock (`validated`/`partial`/`cancelled`/`pending_sync`)
  est reduit a `completed`/`voided`: le paiement partiel au niveau de
  l'eleve existe deja via le ledger (une allocation peut couvrir une partie
  d'une echeance sur plusieurs paiements), donc un paiement lui-meme n'a pas
  besoin d'un statut "partiel" separe; `pending_sync` est un concept
  client/offline sans equivalent serveur, comme les autres `syncStatus` du
  mock deja ecartes dans les lots precedents.
- La projection de reçu JSON et son impression navigateur sont implementees.
  Un PDF backend, un QR verifiable et une verification publique restent a faire.

## Audit et rapports

`GET /audit-logs` (permission `audit.read`) expose en lecture seule le
journal alimente depuis le Lot B1 par `AuditService.record()` sur toutes les
mutations sensibles. Filtrable par `?entityType=&action=&actorUserId=&entityId=`,
limite a 200 lignes les plus recentes (pas de pagination complete: aucune
autre liste de l'API n'en a, voir "Pagination" plus bas). `schoolId` et
`ipAddress` ne sont pas exposes: le premier est redondant avec l'ecole
active du client, le second reste un detail interne.

`GET /reports/overdue-fees` (permission `reports.read`) reutilise le calcul
du ledger (Lot Facturation) pour chaque eleve avec une inscription `active`,
et ne retient que les lignes `due`. `GET /reports/collections-summary`
(filtrable par `?since=&until=`, dates ISO) somme les allocations des
paiements `completed` par type de frais; un paiement `voided` n'y contribue
jamais. Le filtre est une plage de dates de paiement, pas une annee
scolaire: une allocation n'est reliee a aucune annee dans le schema (seule
une classe l'est, via `fee_assignments`), donc un filtre par annee devrait
deviner a travers l'inscription de l'eleve payeur et risquerait d'afficher un
montant collecte inexact — inacceptable pour un rapport financier.

Les deux routes doivent renvoyer des objets stables, sans dependance a un
store UI local. Leur integration frontend est independante du parcours sessions,
qui est desormais branche sur son propre contrat Tuyau.

### Champs reportes

- Pas de pagination/curseur sur `GET /audit-logs`: une limite fixe de 200
  lignes suffit tant qu'aucune liste de l'API n'a de pagination reelle.
- Logs structures/monitoring, sauvegarde/restauration et un "dashboard
  finance" au sens large restent hors perimetre: ce sont des sujets
  d'exploitation (logging applicatif, infra), pas des endpoints API.
- Les conventions de synchronisation (`deleted_at`, `version`, metadonnee de
  source, outbox transactionnelle) ne sont pas ajoutees: la roadmap les place
  explicitement apres la stabilisation des domaines critiques et apres la
  definition d'un protocole pull/push, ce qui n'a pas ete fait. Les ajouter
  maintenant sur des tables deja nombreuses sans protocole cible serait
  premature.

## Pagination

Format recommande:

```json
{
  "data": [],
  "meta": {
    "page": 1,
    "perPage": 25,
    "total": 120,
    "lastPage": 5
  }
}
```

## Filtres

Les filtres doivent rester explicites:

```text
GET /students?search=jean&status=active&page=1&perPage=25
```

Eviter les gros objets JSON encodes dans l'URL pour le MVP.

## Front integration

Chaque tranche backend doit se terminer par:

- generation Tuyau;
- hook ou client front minimal;
- remplacement des mocks sur l'ecran concerne;
- etat loading/error/empty propre;
- test manuel rapide.
