# Onboarding d'une nouvelle ecole

## 1. Objectif

L'onboarding transforme un compte authentifie sans ecole configuree en owner d'une ecole minimale utilisable. Ce n'est pas une visite guidee de l'interface: c'est un workflow metier persistant qui cree les donnees fondatrices.

Il couvre trois situations:

1. nouvel utilisateur qui cree une ecole;
2. utilisateur existant qui ajoute une autre ecole;
3. utilisateur invite qui rejoint une ecole existante.

Le troisieme parcours est une acceptation d'invitation, pas une creation d'ecole.

## 2. Etats apres authentification

```text
aucun membership + invitation valide -> accepter invitation
aucun membership + creation autorisee -> creer une ecole
membership + onboarding incomplet -> reprendre onboarding
membership + onboarding termine -> ouvrir application
plusieurs memberships -> choisir/reprendre l'ecole concernee
```

La redirection vient du contexte retourne par l'API, jamais uniquement de `localStorage`.

## 3. Parcours recommande

### Etape 1 - Creation de l'ecole

Champs minimaux:

- nom affiche;
- nom legal optionnel;
- pays;
- ville/province;
- timezone;
- langue principale;
- devise de reference;
- niveaux proposes si cela permet de choisir un preset.

La creation produit atomiquement:

- school;
- membership owner;
- role owner et roles systeme;
- permissions systeme;
- settings par defaut;
- onboarding state.

### Etape 2 - Identite et branding

- logo optionnel;
- contacts et adresse;
- palette;
- mode clair/sombre par defaut;
- rayon UI;
- format minimal du recu.

Le logo reste optionnel pour ne pas bloquer l'activation.

### Etape 3 - Annee scolaire

- nom de l'annee;
- dates de debut et fin;
- statut initial;
- annee active.

Une seule annee active est autorisee par ecole.

### Etape 4 - Structure scolaire minimale

Deux options:

- appliquer un preset RDC modifiable;
- commencer vide et choisir sections/niveaux.

Minimum recommande pour terminer:

- au moins une section;
- au moins un niveau;
- au moins une classe.

Si la classe est reportee, les modules dependants restent bloques avec une action claire. Un preset appelle les memes services que la creation manuelle.

### Etape 5 - Configuration operationnelle

- devises acceptees;
- compte/caisse principale optionnelle;
- numerotation initiale des recus;
- modules actives selon l'offre;
- preferences d'inscription essentielles.

La finance detaillee reste dans settings. L'onboarding ne demande que le minimum du premier usage.

### Etape 6 - Equipe

- invitation facultative d'un administrateur, secretaire ou caissier;
- choix du role;
- aucun mot de passe partage;
- etape facultative.

### Etape 7 - Verification et activation

- recapitulatif;
- exigences obligatoires et elements manquants;
- validation finale;
- date et acteur de finalisation;
- redirection vers dashboard ou prochain travail recommande.

## 4. Modele de donnees

Table recommandee `school_onboarding_states`:

```text
id
school_id unique FK
status: in_progress | completed | abandoned
current_step
completed_steps jsonb
version integer
started_by_user_id
completed_by_user_id nullable
started_at
completed_at nullable
created_at
updated_at
```

Les vraies donnees restent dans leurs tables de domaine. `completed_steps` contient uniquement la progression et des metadata, jamais une copie des settings ou de la structure scolaire.

`schools.onboarding_completed_at` peut etre ajoute pour les queries frequentes, avec mise a jour transactionnelle.

## 5. API cible

```text
POST   /schools
GET    /schools/:schoolId/onboarding
PATCH  /schools/:schoolId/onboarding/school-profile
PATCH  /schools/:schoolId/onboarding/branding
PATCH  /schools/:schoolId/onboarding/school-year
PATCH  /schools/:schoolId/onboarding/academic-structure
PATCH  /schools/:schoolId/onboarding/operations
POST   /schools/:schoolId/onboarding/invitations
POST   /schools/:schoolId/onboarding/complete
```

Chaque endpoint d'etape:

- est idempotent;
- valide une version pour eviter d'ecraser une progression plus recente;
- sauvegarde les vraies donnees du domaine;
- marque l'etape terminee seulement apres commit;
- retourne la progression et la prochaine etape autorisee.

Le `schoolId` doit appartenir au membership owner/admin du contexte actif.

## 6. Orchestration backend

Le module `onboarding` orchestre les modules proprietaires:

```text
CreateSchoolOnboardingService
  -> tenancy.createSchool
  -> access.createSystemRoles
  -> settings.createDefaults
  -> onboarding.start

CompleteOnboardingService
  -> verifier requirements
  -> onboarding.complete
  -> audit.record
```

Il ne contient pas les regles internes de creation d'une classe, d'un role ou d'une devise. Il appelle les services applicatifs correspondants.

La creation de l'ecole utilise une cle d'idempotence pour eviter les doubles creations dues a une double soumission ou une reprise reseau.

## 7. Architecture frontend FSD

```text
entities/onboarding/
  api/onboarding.queries.ts
  model/onboarding.types.ts
  model/onboarding.requirements.ts

features/onboarding/
  create-school/
  update-school-profile/
  configure-branding/
  configure-school-year/
  configure-academic-structure/
  configure-operations/
  invite-team/
  complete-onboarding/

widgets/onboarding/
  onboarding-shell/
  onboarding-progress/
  onboarding-summary/

pages/staff/onboarding/
  onboarding-page.tsx
```

Les fichiers `routes/_app/onboarding/**` deviennent des adaptateurs minces. La progression vient du serveur. L'URL peut garder une etape lisible, mais le serveur decide si elle est accessible.

## 8. UX et reprise

- sauvegarde explicite a chaque etape;
- navigation retour sans perdre les etapes validees;
- progression sobre et orientee travail;
- etapes facultatives clairement identifiees;
- erreur reseau recuperable;
- conflit de version si un autre appareil a avance;
- bouton quitter et reprendre plus tard;
- aucun acces a un module dont les preconditions manquent;
- apres finalisation, checklist discrete des configurations non bloquantes.

Le parcours ne demande pas tous les settings. Il vise le minimum coherent pour commencer.

## 9. Permissions et politique SaaS

La creation d'une ecole suit une politique plateforme explicite:

- ouverte a tout compte verifie;
- limitee par abonnement;
- ou reservee a un operateur plateforme.

Cette capability plateforme est distincte des permissions d'une ecole. Un owner ne recoit pas automatiquement le droit de creer un nombre illimite d'ecoles.

Seuls owner ou administrateur autorise peuvent reprendre l'onboarding d'une ecole existante.

## 10. Tests obligatoires

- creation atomique ecole + owner + defaults;
- rollback si une initialisation echoue;
- idempotence de double soumission;
- impossibilite de modifier une autre ecole;
- reprise apres deconnexion;
- progression concurrente/version obsolete;
- finalisation refusee si exigences manquantes;
- finalisation reussie une seule fois;
- redirection login correcte pour chaque etat;
- acceptation invitation distincte de la creation d'ecole.

## 11. Definition de fin

L'onboarding est termine lorsque:

- une nouvelle ecole peut etre creee sans intervention SQL;
- le premier utilisateur devient owner dans une transaction;
- le parcours est reprenable sur un autre appareil;
- settings et references minimales sont persistants;
- la finalisation est idempotente et auditee;
- les modules non prets restent bloques avec une action claire;
- les 4 langues sont prises en charge;
- les tests auth, tenancy, rollback et reprise passent.
