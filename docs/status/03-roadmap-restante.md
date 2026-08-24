# Roadmap restante

Date: 21 aout 2026  
Point de depart: lots F1-F7 termines

Cette roadmap remplace les anciennes roadmaps d'implementation. L'ordre est
dicte par le risque d'un pilote reel, pas par le nombre de pages visibles.

## R0 - Fermer les bloqueurs production

Priorite: immediate

### Securite navigateur

- lecture de `XSRF-TOKEN` et envoi de `X-XSRF-TOKEN` par Tuyau 1.2.2: termine;
- suites conditionnelles CSRF et rate limit avec flags actifs: vertes;
- activer CSRF et rate limiting dans les environnements de staging/production;
- documenter CORS, cookies, HTTPS et domaines de deploiement.

### Compte utilisateur

- `/profile` relie a `GET /me` et `PATCH /profile` avec Query, Tuyau, i18n et
  jk-ui: termine;
- store serveur et registre des sessions utilisateur: termines;
- liste et revocations ciblee/globale: terminees et testees;
- routes `profile/sessions` nommees et registre Tuyau regenere: termines;
- `/profile/sessions` migree avec TanStack Query, Tuyau, i18n et jk-ui: termine;
- ajouter la revocation apres changement de mot de passe quand ce parcours
  backend existera.

### CI et base de test

- initialisation directe de `schoolar_test` par le service GitHub Actions:
  terminee;
- executer migrations et tests sur un runner vierge;
- `format:check`, lint, typecheck, builds et tests dans le workflow: termines;
- normaliser les 177 fichiers historiques hors format dans un changement
  mecanique isole;
- verifier automatiquement que les fichiers generes sont a jour;
- corriger toute divergence entre scripts documentes et scripts reels.

### Definition de fin R0

- suites CSRF et rate limit actives et vertes;
- cookie vole inutilisable apres revocation;
- CI verte depuis un PostgreSQL vierge;
- aucun secret de developpement accepte en production.

## R1 - Pilotage, audit et exploitation

Priorite: prochaine tranche fonctionnelle

### Frontend rapports/audit/dashboard

- entity `audit-log`, query keys tenant-aware et page journal avec filtres:
  termines;
- pagination, historique et statistiques audit: contrats backend a definir;
- entity `report`, query keys tenant-aware, impayes et synthese de collecte
  dans `/reports`: termines;
- rapports par classe et exports: contrats backend a definir;
- dashboard principal avec queries reports explicites: termine;
- dashboard activite/alertes: contrats backend a definir;
- conserver les calculs financiers agreges cote backend.

### Exploitation

- logs structures avec correlation request/user/school;
- capture et alerting des erreurs serveur/client;
- sauvegarde PostgreSQL automatisee;
- restauration automatisee testee;
- health/readiness adaptes au deploiement;
- runbooks incident, restauration et rotation de secrets.

### Definition de fin R1

- audit et rapports exposes par l'API ne lisent plus `apps/app/src/data`;
- un operateur peut diagnostiquer une erreur par request id;
- un backup recent est restaure avec succes en test;
- staging reproductible et checklist pilote disponible.

## R2 - Fermer le MVP inscriptions/finances

Priorite: avant commercialisation

### Portail parent

- modele d'identite et liaison responsable-utilisateur;
- politiques d'acces enfant par enfant;
- consultation inscriptions, soldes, ledger et reçus;
- suivi des demandes et notifications minimales;
- demande de derogation selon un vrai workflow.

### Finance restante

- definir si le MVP exige depenses, depots hors paiement et transferts;
- si oui, creer un grand livre immuable et des soldes backend reconciliables;
- enrichir la derogation: periode, expiration, conditions, approbateur et audit;
- generer un PDF de reçu depuis le backend;
- ajouter QR/reference verifiable sans exposer de donnees sensibles;
- definir les relances d'impayes et leur consentement/canal.

### Inscriptions restantes

- pièces justificatives et stockage securise;
- anti-abus du formulaire public;
- import/export eleves avec validation et rapport d'erreurs;
- progression/reinscription massive si confirmee comme besoin pilote.

### Definition de fin R2

- un parent authentifie ne voit que ses enfants;
- reçu et solde sont reconciliables depuis l'API;
- aucune somme critique n'est calculee uniquement dans React;
- parcours inscription et paiement testes en E2E.

## R3 - Operations academiques secondaires

Priorite: apres validation du pilote coeur

- matieres, cours et affectations;
- horaires, creneaux et detection de conflits;
- communication staff/parents;
- pages teacher et student encore placeholders;
- model versions uniquement si un besoin produit concret le justifie.

Ne pas migrer ces maquettes en bloc. Chaque domaine suit:

```text
migration -> service -> permission -> API/Tuyau -> entity -> feature -> page -> tests
```

## R4 - PWA, sync et desktop

Priorite: apres stabilisation cloud

### Protocole avant interface

- definir identifiants globaux, revisions, tombstones et ownership;
- definir push/pull, idempotence, ordre et conflits;
- ajouter outbox transactionnelle et journal de synchronisation;
- interdire ou encadrer strictement les operations financieres offline.

### Livraison progressive

1. PWA installable en lecture et cache statique;
2. file locale pour operations explicitement autorisees;
3. sync cloud testee avec coupures reseau;
4. prototype Tauri client;
5. serveur local ecole seulement apres preuve du protocole.

### Definition de fin R4

- aucune maquette `sync.ts` n'est presentee comme fonctionnement reel;
- tests de reprise, doublon, conflit et suppression;
- reconciliation financiere prouvee apres resynchronisation.

## R5 - Qualite continue

Ce lot accompagne tous les autres:

- tests composants profil/sessions avec QueryClient et frontiere API mockee:
  termines;
- etendre les tests composants avec QueryClient aux autres domaines critiques;
- tests permissions UI et erreurs normalisees;
- E2E des parcours login, onboarding, inscription et paiement;
- audit accessibilite clavier/lecteur d'ecran;
- verification des quatre langues et retrait des libelles en dur;
- budgets bundle/performance et mesures des requetes;
- documentation mise a jour dans le meme changement.

## Ordre de decision

| Ordre | Lot                       | Pourquoi maintenant                        |
| ----- | ------------------------- | ------------------------------------------ |
| 1     | R0 securite/CI            | Bloque tout deploiement responsable        |
| 2     | R1 exploitation/rapports  | Rend le pilote observable et administrable |
| 3     | R2 MVP parent/finance     | Ferme la promesse commerciale principale   |
| 4     | R3 operations academiques | Etend le produit apres validation du coeur |
| 5     | R4 sync/desktop           | Risque eleve, depend d'un cloud stable     |

## Regle de passage

Un lot n'est termine que si:

- contrats et limites documentes;
- tenancy et permissions testees;
- migrations testees sur base vide;
- erreurs stables;
- frontend sans mock dans le domaine;
- loading/error/empty/forbidden traites;
- i18n, accessibilite et responsive verifies;
- lint, typecheck, builds et tests verts en CI.
