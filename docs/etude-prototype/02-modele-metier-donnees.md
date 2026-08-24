# Modele metier et donnees

## Principe central

Le modèle est multi-école. Une `School` représente un espace de travail isolé. La plupart des entités métier ont un `schoolId`. Un `User` est global, puis rattaché à une ou plusieurs écoles via `Membership`.

Le contexte de requête est reconstruit dans `src/lib/session.ts`:

- session utilisateur via cookie;
- liste des écoles accessibles;
- école active;
- rôle propriétaire ou permissions effectives;
- redirection si l'utilisateur n'est pas authentifié, n'a pas d'école ou n'a pas la permission.

## Entités principales

### Identité et tenancy

- `User`: compte staff global.
- `Session`: session staff avec `activeSchoolId`.
- `School`: école, devise de base, informations générales et configuration des reçus.
- `Membership`: lien utilisateur-école.
- `Role`, `Permission`, `Module`: RBAC par école.

### Scolarité

- `SectionCatalog`: catalogue global des sections.
- `SchoolSection`: sections activées pour une école.
- `Level`: niveau scolaire, avec `levelType`, ordre et lien `nextLevelId`.
- `ClassOption`: option/spécialité, par exemple Informatique ou Pédagogie.
- `Class`: classe rattachée à un niveau, optionnelle avec une option.
- `SchoolYear`: année scolaire avec période, statut actif/clôturé et période d'inscription en ligne.
- `Student`: fiche élève.
- `Enrollment`: inscription d'un élève dans une classe pour une année.
- `EnrollmentWorkflow`: workflow d'inscription.
- `EnrollmentDocument`: documents liés à l'inscription.

### Parents

- `Guardian`: parent ou tuteur, avec téléphone unique.
- `GuardianSession`: session parent.
- `StudentGuardian`: relation parent-enfant.
- `GuardianLinkRequest`: demande de liaison parent-école.

### Finances

- `PaymentFrequency`: fréquences configurables.
- `FeeType`: type de frais.
- `FeeAssignment`: frais applicable à toute l'école ou à une classe pour une année.
- `Payment`: paiement élève.
- `PaymentAllocation`: répartition d'un paiement sur des frais.
- `PaymentTender`: détail multi-devise de ce qui a été reçu.
- `FinancialAccount`: caisse, banque ou mobile money.
- `Transaction`: mouvement de caisse/banque.
- `PaymentPlan`, `FeeInstallment`: échéanciers.
- `Discount`, `FeeDiscount`: réductions/bourses/exonérations.
- `Derogation`: demande de délai de paiement.
- `SchoolBudget`: budget prévisionnel.
- `BankReconciliation`, `ReconciliationLine`: rapprochement bancaire.

### Transversal

- `Notification`: notification email/SMS/in-app.
- `AuditLog`: journal d'audit.

## Regles de separation des donnees

Le principe voulu est clair: toute requête métier doit filtrer par `schoolId`. Beaucoup d'actions le font correctement, surtout finances, frais, classes et élèves. Quelques flux doivent être durcis, notamment ceux qui manipulent des transferts ou des workflows, car certains accès utilisent seulement un identifiant sans toujours revérifier l'appartenance à l'école active.

## Regles d'argent

Les montants sont stockés en unités mineures entières, généralement des centimes. L'affichage repasse par `Intl.NumberFormat`.

La multi-devise fonctionne ainsi:

- l'école a une devise de base (`School.currency`);
- chaque devise acceptée a un `rateToBase`;
- un paiement stocke le montant appliqué aux frais dans la devise de base;
- chaque `PaymentTender` garde le montant original reçu, le taux snapshot et le montant converti.

Ce snapshot est important: un reçu historique reste vrai même si le taux change plus tard.

## Points de vigilance du modèle

- Plusieurs statuts sont des `String` libres au lieu d'enums contrôlés. C'est flexible, mais risqué.
- Le changement de devise de base d'une école existe dans les paramètres, mais la migration des comptes, frais et historiques n'est pas traitée.
- `Student` appartient à une seule école, alors que certains flux de transfert créent une inscription dans une autre école avec le même étudiant. C'est conceptuellement ambigu pour une vraie séparation de tenants.
- Le modèle contient beaucoup de modules préparés. Pour un MVP, il faudra décider lesquels sont réellement supportés.
