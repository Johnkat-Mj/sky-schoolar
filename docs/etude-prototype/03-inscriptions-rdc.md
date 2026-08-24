# Inscriptions et structure scolaire RDC

## Structure academique

Le prototype tient compte d'une organisation scolaire proche du contexte RDC.

Le seed crée trois sections globales:

- Maternelle
- Primaire
- Secondaire

Chaque école active ses sections via `SchoolSection`. Les niveaux sont rattachés à une section et peuvent être reliés entre eux par `nextLevelId` pour représenter la progression normale.

Dans les données de démo, la chaîne de niveaux est:

- 1ère, 2ème, 3ème Maternelle
- 1ère à 6ème primaire
- 7ème et 8ème secondaire, comme cycle commun
- 1ère à 4ème des humanités, avec options possibles

Les `ClassOption` permettent de représenter les filières ou options: Informatique, Pédagogie Générale, Mécanique Auto, etc. Une `Class` peut avoir une option, ce qui correspond bien aux humanités.

## Annees scolaires

Une école peut créer plusieurs `SchoolYear`. L'application impose côté logique qu'une seule année soit active:

- activer une année désactive les autres;
- une année clôturée ne peut pas être réactivée;
- une année active doit être désactivée avant clôture;
- une année peut avoir une période d'inscription en ligne (`enrollmentStartDate`, `enrollmentEndDate`).

La clôture redirige vers un flux de préparation/réinscription, mais la logique est encore à consolider.

## Eleves

Un élève a:

- matricule unique par école;
- prénom, nom, genre, naissance;
- informations simples du tuteur;
- statut actif.

La création staff peut:

- générer un matricule du type `EL-0001`;
- accepter un matricule manuel;
- inscrire directement l'élève dans une classe si une année active existe.

## Inscription staff

Le module inscriptions crée:

- un `Student`;
- un `Enrollment` provisoire;
- un `EnrollmentWorkflow` avec statut initial `DRAFT`;
- des documents optionnels.

Le workflow prévu:

- `DRAFT`
- `EN_ATTENTE`
- `VALIDE`
- `A_COMPLETER`
- `REJETE`
- `ACTIF`

Les actions staff permettent de soumettre, valider, demander complément, rejeter ou activer. Le rejet notifie les parents liés.

## Inscription en ligne

L'inscription en ligne ne doit pas obliger le parent à se connecter à un portail. Le parcours principal doit être simple: le parent ouvre le lien public d'inscription de l'école, choisit le type de demande, remplit le formulaire et soumet le dossier.

Le portail parent reste utile, mais comme confort optionnel:

- préremplir les informations d'un parent déjà connu;
- permettre de suivre l'état de la demande;
- consulter ensuite les enfants, soldes et reçus;
- éviter de ressaisir les informations lors d'une réinscription.

Le système ne doit pas simplement bloquer parce qu'un nom existe déjà dans l'école: en RDC, plusieurs élèves peuvent avoir des noms proches ou identiques, et le bon traitement dépend surtout de l'intention de la demande.

Le formulaire doit proposer trois cas:

1. `INSCRIPTION`: nouvel élève qui commence dans l'école.
2. `REINSCRIPTION`: enfant déjà connu par l'école, qui revient pour une nouvelle année scolaire.
3. `INSCRIPTION_SPECIALE`: enfant transféré depuis une autre école. Dans la première version, on suppose que l'école de provenance n'est pas sur la plateforme.

### Cas 1: inscription

Ce cas concerne un nouvel élève qui n'a pas encore de dossier dans l'école.

Le parent renseigne normalement:

- identité de l'enfant;
- date et lieu de naissance si nécessaire;
- genre;
- classe ou niveau demandé;
- informations parent/tuteur;
- documents demandés par l'école.

Traitement logique:

- vérifier qu'une année active existe;
- vérifier que la période d'inscription en ligne est ouverte;
- créer un nouveau `Student`;
- générer un matricule temporaire ou définitif selon la politique de l'école;
- créer ou retrouver un `Guardian` à partir du téléphone/email fourni;
- lier le parent via `StudentGuardian`;
- créer un `Enrollment` en `pending`;
- créer un `EnrollmentWorkflow` d'origine `PARENT_ONLINE` en `EN_ATTENTE`;
- notifier le parent et l'administration.

Le système peut afficher une alerte douce si un élève similaire existe, mais ne doit pas bloquer automatiquement. La décision doit rester à l'administration lors de la validation.

### Cas 2: reinscription

Ce cas concerne un enfant déjà inscrit ou déjà connu dans l'école.

Le parcours recommandé est le portail parent. Si le parent est connecté, il voit les enfants déjà liés à son compte et peut lancer la réinscription sans ressaisir tout le dossier. C'est le chemin le plus simple et le moins risqué.

Il faut aussi prévoir un parcours alternatif sans compte parent, pour les cas où le parent n'a pas encore accès au portail. Dans ce cas, le formulaire doit demander des informations suffisantes pour retrouver l'élève:

- matricule;
- classe précédente;
- nouvelle classe demandée;
- code de réinscription si l'école en utilise un;
- date de naissance;
- téléphone du parent ou tuteur déjà connu.

Le système peut alors retrouver un dossier probable, mais la réinscription doit rester en attente de validation si la correspondance n'est pas certaine.

Traitement logique:

- retrouver le `Student` existant dans l'école;
- vérifier qu'il n'a pas déjà une inscription active pour l'année cible;
- vérifier la classe précédente fournie, si le parcours est public;
- proposer la classe suivante à partir de la progression `nextLevelId`, ou utiliser la nouvelle classe demandée;
- créer un nouvel `Enrollment` pour l'année active;
- relier ce nouvel enrollment à l'ancien via `reEnrolledFromId`;
- créer un workflow si l'école veut valider les réinscriptions;
- notifier le parent.

La réinscription ne doit donc pas créer un doublon d'élève. Elle prolonge l'historique scolaire de l'enfant.

### Cas 3: inscription speciale

Ce cas concerne un enfant transféré depuis une autre école. Pour le MVP, on suppose que l'école de provenance n'est pas encore sur la plateforme.

Le parent renseigne:

- identité de l'enfant;
- école de provenance;
- dernière classe suivie;
- classe ou niveau demandé;
- motif du transfert si demandé;
- documents: bulletin, attestation de fréquentation, certificat de transfert, acte de naissance, etc.

Traitement logique:

- créer un nouveau `Student` dans l'école d'accueil;
- créer un `Enrollment` en `pending`;
- créer un `EnrollmentWorkflow` avec origine `PARENT_ONLINE` et type `INSCRIPTION_SPECIALE`;
- stocker les informations de provenance dans le dossier d'inscription;
- demander une validation administrative plus stricte;
- après validation, activer l'inscription dans la classe décidée par l'école.

Ce cas ne doit pas utiliser le mécanisme de transfert interne entre deux écoles de la plateforme. C'est un dossier d'entrée spécial avec provenance externe.

### Donnees a ajouter au modele

Le modèle actuel a `EnrollmentWorkflow.origin`, mais il lui manque un champ exprimant le type de demande. Ajouter idéalement:

- `requestType`: `INSCRIPTION` | `REINSCRIPTION` | `INSCRIPTION_SPECIALE`;
- `submittedByName`, `submittedByPhone`, `submittedByEmail`;
- `guardianId` optionnel, car le parent peut soumettre sans compte;
- `previousSchoolName` pour l'inscription spéciale;
- `previousClassName` ou niveau précédent;
- `transferReason`;
- `sourceEnrollmentId` ou `reEnrolledFromId` selon le cas;
- statut de vérification des documents.

Cette distinction rend le flux plus juste et évite de mélanger nouveau dossier, continuité scolaire et transfert externe.

### Compte parent apres soumission

Après la soumission, le système peut proposer au parent de créer un compte ou de confirmer son téléphone. Cela ne doit pas bloquer le dépôt du dossier. Le compte parent sert surtout après coup:

- suivre la demande;
- recevoir les notifications;
- accéder aux reçus;
- demander une dérogation;
- gérer plusieurs enfants.

## Reinscription massive

Le module de réinscription massive part d'anciens enrollments et crée de nouveaux enrollments pour l'année active. Les actions prévues sont:

- `PROMOTE`
- `REPEAT`
- `GRADUATE`
- `WITHDRAWN`

Le système marque l'ancien enrollment puis crée un nouveau lien avec `reEnrolledFromId`. Cette base est utile, mais la logique de progression automatique via `nextLevelId` doit être mieux cadrée avant production.

## Transferts

Le transfert entre écoles de la plateforme doit rester une opération de copie contrôlée. On ne déplace pas le même `Student` d'une école à l'autre, parce que chaque école doit garder son propre dossier, ses propres inscriptions, ses propres finances et ses propres responsabilités.

Traitement logique:

- dans l'école source, l'inscription active est marquée `transferred`;
- le motif, la date, l'école de destination et les documents de transfert sont conservés;
- dans l'école destination, le système crée une nouvelle fiche `Student` à partir d'une copie des informations utiles;
- une nouvelle inscription est créée dans la classe décidée par l'école destination;
- un lien de traçabilité conserve l'origine du transfert, sans partager directement le même dossier élève.

Cette logique protège l'isolation SaaS: même si deux écoles sont sur la plateforme, chacune possède sa copie du dossier. L'historique source reste consultable par l'école source, et l'école destination commence son propre historique à partir du transfert.

Pour une première version, le transfert interne peut rester secondaire. Le cas prioritaire reste l'inscription spéciale depuis une école externe hors plateforme.

## Fragilites observees

- `activateEnrollmentAction` contient une branche avec `classId: ""` si aucun enrollment n'existe déjà. Cela cassera en base.
- Le prototype actuel vérifie l'existence d'un élève au même nom pendant l'inscription parent; cette règle doit être remplacée par une alerte de similarité non bloquante et par le choix explicite du type de demande.
- Le prototype peut réutiliser le même `Student` lors d'un transfert entre écoles; la cible doit plutôt créer une copie dans l'école destination.
- Certaines validations de workflow ne revérifient pas assez strictement `schoolId`.
- Les documents sont représentés par URL, mais il n'y a pas encore de stockage fichier robuste.
- Les statuts sont des chaînes libres.
- Le workflow d'inscription est plus avancé dans le modèle que dans les garde-fous métier.
