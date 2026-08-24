# Matrice fonctionnelle

Date de reference: 21 aout 2026

Legende:

- `Termine`: parcours persistant relie de bout en bout et teste;
- `Partiel`: socle reel, mais fonctions importantes manquantes;
- `Mock`: interface alimentee par `apps/app/src/data` ou mutations locales;
- `Placeholder`: route presente sans fonction;
- `Absent`: aucun contrat utilisable.

| Domaine                                 | Backend                           | Frontend                      | Tests                      | Statut  | Reste principal                       |
| --------------------------------------- | --------------------------------- | ----------------------------- | -------------------------- | ------- | ------------------------------------- |
| Auth staff de base                      | login/register/logout/me          | Relie                         | Fonctionnels               | Termine | Activer CSRF/rate limit en production |
| Profil utilisateur de base              | GET me + PATCH profile            | FSD relie                     | Fonctionnels + entity + UI | Termine | Changement d'e-mail hors contrat      |
| Sessions utilisateur                    | Liste et revocations persistantes | FSD relie                     | Fonctionnels + entity + UI | Termine | Revocation apres changement sensible  |
| Recuperation/verification/2FA           | Absent                            | UI seulement                  | Absent                     | Mock    | Tokens, mail, 2FA, recovery           |
| Multi-ecole et contexte                 | Persistant, middleware tenant     | School switcher relie         | Cross-tenant               | Termine | UX erreurs/reconnexion                |
| Roles/permissions/invitations           | Persistant                        | FSD relie                     | Fonctionnels + entity      | Termine | Aucun blocage de domaine              |
| Settings identite/branding              | Persistant                        | FSD relie                     | Fonctionnels + entity      | Termine | Domaine custom verifie                |
| Devises/comptes/settings finance        | Persistant                        | FSD relie                     | Fonctionnels + entity      | Termine | Soldes de comptes                     |
| Reglages reçus                          | Persistant                        | FSD relie                     | Fonctionnels               | Termine | PDF/QR/verif publique                 |
| Onboarding ecole                        | Workflow versionne                | FSD relie                     | Fonctionnels + entity      | Termine | Tests composant/E2E                   |
| Annees/sections/niveaux/options/classes | CRUD tenant-aware                 | FSD relie                     | Fonctionnels + entity      | Termine | Progression de classe                 |
| Staff/affectations                      | Persistant                        | FSD relie                     | Fonctionnels + entity      | Termine | Planning et paie hors MVP             |
| Eleves/responsables                     | Persistant + pagination           | FSD relie                     | Fonctionnels + entity      | Termine | Documents/import massif               |
| Inscriptions internes                   | Cycle de vie persistant           | FSD relie                     | Fonctionnels               | Termine | Transfert riche/documents             |
| Inscription publique                    | Depot + suivi securise            | Relie                         | Fonctionnels               | Termine | Anti-abus, pièces jointes             |
| Portail parent                          | Aucun domaine dedie               | Routes mockees                | Absent                     | Mock    | Identite, acces enfant, soldes, reçus |
| Frais/affectations/echeanciers          | Persistant                        | FSD relie                     | Fonctionnels + entity      | Termine | UX edition complete                   |
| Reductions                              | Persistant                        | FSD relie                     | Fonctionnels               | Partiel | Expiration, conditions, approbation   |
| Ledger eleve                            | Calcule par API                   | Paiement relie                | Fonctionnels               | Termine | Historique explicatif enrichi         |
| Sessions de caisse                      | Transactionnel                    | FSD relie                     | Fonctionnels               | Termine | Journal de caisse general             |
| Paiements/annulations                   | Transactionnel/idempotent         | FSD relie                     | Critiques                  | Termine | Moyens/reference enrichis             |
| Reçu                                    | Projection API                    | Preview/impression navigateur | Fonctionnel                | Partiel | PDF, QR, verification publique        |
| Cashbook general                        | Paiements seulement               | Vue partielle                 | Paiements                  | Partiel | Depenses, transferts, soldes          |
| Impayes                                 | Rapport API                       | FSD relie                     | Fonctionnels               | Termine | Relances et workflow recouvrement     |
| Synthese collectes                      | API                               | FSD relie                     | Fonctionnels + entity      | Termine | Exports et ventilations futures       |
| Audit                                   | API lecture seule                 | Journal FSD relie             | Fonctionnels + entity      | Partiel | Pagination, historique, statistiques  |
| Dashboard                               | APIs reports composees            | Racine FSD, sous-vues mockees | Entity report              | Partiel | Activite/alertes et contrats dedies   |
| Cours/matieres                          | Absent                            | CRUD local mock               | Absent                     | Mock    | Modele, permissions, API              |
| Horaires                                | Absent                            | Editeurs mockes               | Absent                     | Mock    | Modele, conflits, API                 |
| Communication                           | Absent                            | Mock staff/parent             | Absent                     | Mock    | Canal, messages, consentement         |
| Rapports/export                         | Deux rapports API                 | Deux vues FSD, reste mocke    | Backend + entity           | Partiel | Classes, exports asynchrones          |
| Synchronisation                         | Absent                            | Maquette riche                | Absent                     | Mock    | Protocole, revisions, outbox          |
| PWA                                     | Absent                            | Responsive seulement          | Absent                     | Absent  | Manifest, SW, cache policy            |
| Desktop Tauri                           | Absent                            | Absent                        | Absent                     | Absent  | Apres protocole sync                  |
| Sauvegarde/monitoring                   | Absent                            | Sans objet                    | Absent                     | Absent  | Runbooks et automatisation            |

## Routes de compatibilite a ne pas confondre avec des fonctions

- `/paiement/partial`: aucun statut paiement `partial` cote serveur;
- `/paiement/unsynced`: aucun protocole sync cote serveur;
- `/cashbook/accounts`: comptes reels, mais aucun solde comptable expose;
- `/cashbook/reconciliation`: ecarts de cloture seulement, pas rapprochement
  bancaire general;
- `/derogations`: reductions serveur simplifiees, pas workflow de delai riche.

## Mocks encore autorises

Ils restent autorises uniquement tant que leur domaine n'est pas migre:

- dashboard;
- rapports et exports non exposes;
- portail parent;
- cours, matieres, horaires et communication;
- securite du profil;
- synchronisation et conflits.

Chaque migration retire seulement les mocks de son domaine et conserve les URLs
existantes jusqu'a une decision explicite de compatibilite.
