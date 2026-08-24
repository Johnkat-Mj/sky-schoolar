# Risques et roadmap MVP vendable

## Risques critiques

### Fuite de donnees entre ecoles

Le modèle repose sur `schoolId`. C'est correct, mais chaque requête doit le respecter. Quelques actions doivent être auditées pour s'assurer qu'un identifiant reçu depuis un formulaire ne permet jamais d'agir hors de l'école active.

Priorité: très haute.

### Comptabilite et soldes

Le calcul de solde de compte semble additionner paiements et transactions entrantes, alors que les paiements créent déjà des transactions `IN`. Il faut décider si la source de vérité de la trésorerie est:

- `Payment` + transactions manuelles;
- ou uniquement `Transaction`;
- ou un ledger plus strict.

Priorité: très haute.

### Flux d'inscription incomplets

Le workflow existe mais certaines branches sont encore prototype. Exemple: activation sans `classId` valide. Avant vente, l'inscription doit être une machine d'état claire.

Priorité: haute.

### White-label surestime

Aujourd'hui, le white-label est surtout présent sur les reçus et les infos école. Le produit n'a pas encore de thème global, domaine par école, modules activables ou layout configurable.

Priorité: haute pour vendre comme white-label.

### Offline desktop non modele

La version desktop offline-first n'est pas encore représentée dans le code. Or elle impose une architecture différente: base locale, événements de changement, synchronisation, conflits, audit et sécurité locale.

Priorité: très haute si le desktop sort en même temps que le web.

### Absence de tests

Le projet contient beaucoup de logique métier sensible sans tests visibles. Les finances, permissions, inscriptions et multi-tenant doivent être couverts.

Priorité: haute.

## Dette technique observee

- Statuts métier en chaînes libres.
- Certaines règles de validation dispersées dans les Server Actions.
- Beaucoup de modules ajoutés avant stabilisation du coeur.
- Quelques fichiers portent des signes de prototype rapide.
- Le modèle contient des concepts avancés non complètement reliés aux écrans.
- Pas encore de stratégie claire pour fichiers/documents.
- Pas encore de stratégie claire pour notifications SMS/WhatsApp, pourtant importantes en RDC.
- Pas encore de stratégie claire pour synchronisation offline/online.

## MVP vendable recommande

Pour une première version commercialisable, garder un périmètre serré:

### 1. Administration école

- création/provisionnement d'école;
- utilisateurs, rôles, permissions;
- paramètres école;
- branding minimal: logo, couleurs, reçu, domaine/sous-domaine.

### 2. Structure scolaire RDC

- sections;
- niveaux;
- classes;
- options;
- années scolaires;
- période d'inscription.

### 3. Inscriptions

- création élève;
- inscription staff;
- inscription parent en ligne;
- validation/rejet/demande de complément;
- documents;
- réinscription annuelle simple.

### 4. Finances

- frais scolaires;
- affectations par classe/année;
- encaissement multi-devise;
- reçu PDF;
- caisse, banque, mobile money;
- annulation logique;
- impayés;
- rapports essentiels.

### 5. Portail parent

- voir enfants;
- voir soldes;
- voir paiements/reçus;
- demander dérogation;
- inscription en ligne.

## Roadmap technique proposee

### Phase 1: audit et stabilisation

- Corriger le calcul de solde financier.
- Auditer toutes les requêtes pour `schoolId`.
- Remplacer les statuts critiques par enums ou constantes contrôlées.
- Fixer le workflow d'inscription.
- Ajouter tests unitaires sur `money`, `finance`, permissions, inscriptions.

### Phase 2: MVP inscriptions + finances

- Finaliser les écrans inscriptions staff/parent.
- Finaliser reçus et impression.
- Intégrer réductions dans tous les calculs de solde.
- Clarifier échéanciers et paiements partiels.
- Ajouter exports CSV/PDF fiables.
- Rendre les écrans principaux responsive/PWA.

### Phase 3: desktop offline-first

- Définir le modèle de synchronisation.
- Ajouter IDs clients/appareils.
- Créer une file d'événements locale.
- Prévoir numéros de reçus compatibles offline.
- Définir les conflits et règles de résolution.
- Identifier les actions interdites offline au départ.

### Phase 4: white-label cloud

- Ajouter branding école global.
- Ajouter résolution domaine/sous-domaine.
- Ajouter feature flags/modules par école.
- Ajouter plan d'abonnement et limites.
- Séparer clairement superadmin plateforme et admin école.

### Phase 5: industrialisation

- Passer SQLite vers PostgreSQL.
- Ajouter migrations contrôlées.
- Ajouter backups par école.
- Ajouter monitoring, logs, audit renforcé.
- Préparer un mode instance dédiée pour gros clients.

### Phase 6: mobile native

- Reprendre les usages validés par la PWA.
- Prioriser le portail parent et les notifications.
- Ajouter capture documents/caméra si utile.
- Eviter de dupliquer trop tôt toutes les fonctions staff.

## Decision produit immediate

La décision la plus importante maintenant: vendre d'abord une version web cloud standard configurable, responsive/PWA, avec un desktop offline-first pensé autour du même coeur métier. Les copies dédiées peuvent rester une offre premium, mais le coeur doit rester commun. Sinon chaque école deviendra un mini-projet logiciel séparé.
