# Audit de l'etat actuel

Date: 21 aout 2026  
Perimetre: monorepo complet, documentation, API, frontend, base, tests et CI  
Verdict: fondations et coeur MVP avances, mais pilote production non pret

## Methode

L'audit repose sur le code present et non sur les anciens plans:

- inventaire de `apps/api/app`, `apps/api/start/routes.ts` et des migrations;
- inventaire FSD et recherche des imports `~/data/` dans les routes;
- lecture de la configuration auth, session, CSRF, rate limiting et CI;
- lecture des tests backend/frontend et execution de la matrice de verification;
- comparaison avec le perimetre MVP de `docs/PROJECT_DESCRIPTION.md`.

## Instantane mesurable

| Mesure                                     | Etat observe |
| ------------------------------------------ | -----------: |
| Routes frontend TSX                        |          142 |
| Routes API nommees dans Tuyau              |          119 |
| Migrations PostgreSQL                      |           16 |
| Modeles backend                            |           33 |
| Fichiers de tests backend                  |           17 |
| Fichiers de tests frontend                 |           17 |
| Routes frontend important encore `~/data/` |           23 |
| Routes placeholder explicites              |           13 |

Derniere verification complete avant cet audit:

- lint monorepo: vert;
- typecheck des 4 packages: vert;
- build API: vert;
- build application client et SSR: vert;
- frontend: 38 tests passants, dont 5 tests de composants profil/sessions;
- API: 142 tests passants et 6 skips conditionnels, sans regression;
- suites conditionnelles: 3 tests CSRF et 3 tests rate limit passants avec
  leurs flags respectifs actifs;
- format global: rouge, 177 fichiers historiques hors format; les fichiers des
  tranches migrees et cette documentation sont formates.

Ces nombres servent de point de comparaison. La CI doit rester l'autorite a
chaque changement.

## Ce qui est deja fait

### Fondation technique

- monorepo pnpm/Turborepo avec `apps/api`, `apps/app`, `packages/ui` et
  `packages/shared`;
- AdonisJS 7, Lucid et PostgreSQL;
- TanStack Start SSR, React 19, TanStack Query, Tuyau et jk-ui;
- lint type-aware, formatage, typecheck, builds et tests dans GitHub Actions;
- registre Tuyau et arbre TanStack Router versionnes comme fichiers generes.

### Auth, tenancy et acces

- inscription staff, login, logout et utilisateur courant;
- profil de base relie de bout en bout pour le nom, la locale et l'avatar, avec
  e-mail en lecture seule selon le contrat serveur;
- sessions utilisateur persistantes, identification de la session courante et
  revocations ciblee/globale reliees dans `/profile/sessions`;
- ecole active obligatoire via `x-school-id` sur les domaines prives;
- memberships, roles, permissions et invitations persistants;
- scopes section/classe verifies dans le tenant;
- protection du dernier owner et tests cross-tenant;
- erreurs API stables et JSON.

### Configuration et onboarding

- identite, branding, reçus, finance, devises et comptes financiers persistants;
- onboarding versionne, reprenable et idempotent;
- creation d'annee, structure minimale, operations et invitations d'equipe;
- ecrans FSD relies aux APIs avec Query, mutations et permissions UI.

### Coeur scolaire

- annees scolaires, sections, niveaux, options et classes;
- staff et affectations;
- eleves, responsables, liens eleve-responsable et inscriptions;
- cycle de vie d'inscription valide cote serveur;
- formulaire public, suivi par reference + telephone et reinscription controlee;
- pagination serveur des annuaires principaux.

### Finance F1-F7

- types de frais, affectations, echeanciers et reductions;
- ledger eleve calcule par le backend;
- sessions de caisse avec ouverture, confirmation et cloture;
- encaissements multi-devise avec taux fige, tenders et allocations;
- idempotence contre les doubles soumissions;
- annulation compensatoire sans suppression d'historique;
- numeros de reçu atomiques et projection de reçu fournie par l'API;
- impayes et synthese de collecte calcules par le backend;
- routes finance migrees en FSD, sans calcul critique dans React.

### Qualite deja couverte

- migration depuis une base PostgreSQL vide;
- tests tenancy, permissions, invitations, erreurs, settings, academics, staff,
  inscriptions, facturation, caisse, paiements, audit et rapports;
- tests frontend des mappers, query keys tenant-aware et normalisation d'erreur;
- tests de composants profil et sessions avec QueryClient, i18n et frontiere API
  mockee;
- CI avec lint, typecheck, builds et tests.

## Findings prioritaires

### P0 - La securite doit encore etre activee par environnement

`CSRF_ENABLED` et `RATE_LIMIT_ENABLED` valent `false` par defaut. Tuyau 1.2.2
lit automatiquement le cookie `XSRF-TOKEN` et le renvoie dans
`X-XSRF-TOKEN`. Les suites conditionnelles CSRF et rate limit sont vertes avec
les flags actifs. Le risque restant est une configuration de production qui
laisserait ces protections desactivees.

Action: rendre les valeurs de production obligatoires et documenter les
parametres CORS, cookies, HTTPS et domaines de deploiement.

### P0 - Le workflow CI doit etre confirme sur GitHub Actions

Le service GitHub Actions initialise maintenant directement `schoolar_test` et
les migrations s'executent avec `NODE_ENV=test`. Le YAML est valide et la
matrice locale hors format global est verte, mais cette revision n'a pas encore
ete observee sur un runner GitHub Actions vierge.

Action: valider le workflow sur un runner vierge et conserver la preparation
explicite de `schoolar_test`.

### P1 - La base de formatage globale n'est pas propre

`pnpm format:check` signale 177 fichiers historiques dans plusieurs domaines,
dont beaucoup ne font pas partie des tranches frontend migrees. Les reformater
en masse dans une tranche fonctionnelle produirait un diff transversal difficile
a relire et a attribuer.

Action: consacrer un changement mecanique isole au formatage global, sans
modification fonctionnelle, afin de retablir le check deja bloquant en CI.

### P0 - Le pilote n'a pas de dispositif d'exploitation

Il n'existe pas de procedure de deploiement, sauvegarde/restauration testee,
monitoring, alerting, rotation de secrets ou runbook d'incident.

Action: livrer un environnement de staging reproductible, un backup restaure en
test et des controles de sante/erreur avant toute ecole pilote.

### P1 - Dashboard et rapports avances restent mockes

Le journal `/audit` et `/audit/audit-logs` consomme maintenant l'API avec des
filtres tenant-aware. Les vues audit historique/statistiques restent des
placeholders faute de contrats dedies. `/reports`, `/reports/payments` et
`/reports/overdue` consomment desormais les APIs de synthese des collectes et
d'impayes. Le dashboard principal compose ces memes sources sans inventer de
totaux multi-devises. Les rapports par classe, les exports et les vues dashboard
activite/alertes restent alimentes par des fixtures faute de contrats serveur.

Action: definir les contrats d'activite/alertes, rapports par classe et exports
avant de remplacer leurs maquettes.

### P1 - Le portail parent est une maquette

Toutes les routes `_parent` utilisent `parent-portal.ts`. Il n'existe ni auth
parent complete, ni endpoints de consultation enfant/solde/reçu, ni mutation de
derogation ou communication.

Action: definir d'abord le modele d'identite parent et les politiques d'acces,
puis migrer consultation avant mutations.

### P1 - Le domaine financier reste volontairement incomplet

- pas de grand livre general, depense, depot hors paiement ou transfert;
- pas de solde fiable par compte financier;
- la “derogation” est une reduction sans expiration ni conditions riches;
- le reçu est une projection JSON imprimable par le navigateur, sans PDF signe,
  QR verifiable ou endpoint de verification publique;
- `partial` et `unsynced` restent des URLs de compatibilite sans statut serveur.

Ces limites doivent rester visibles dans le produit et ne jamais etre simulees
par des calculs frontend.

### P1 - Les parcours auth secondaires sont seulement visuels

Mot de passe oublie, verification email, changement de mot de passe et 2FA
n'ont pas les contrats backend correspondants. La gestion des sessions est
desormais persistante et reliee de bout en bout; la revocation apres changement
de mot de passe depend encore de ce futur parcours backend.

### P2 - Une part importante de l'interface reste mockee

Les cours/matieres, horaires, communication, securite du profil, sync, portail
parent, dashboard et rapports secondaires utilisent encore `apps/app/src/data`.
Treize routes sont des placeholders explicites. L'URL historique `/users`
reutilise maintenant la page FSD reelle de `/settings/users`.

### P2 - Les tests frontend de composants restent trop localises

Les tests frontend couvrent les mappers, query keys et desormais les composants
profil/sessions avec QueryClient. Il manque encore cette couverture sur les
permissions visibles, formulaires critiques, navigation et parcours E2E
navigateur des autres domaines.

### P2 - i18n et accessibilite ne sont pas verifies systematiquement

Le fournisseur 4 langues existe, mais beaucoup de routes mockees contiennent
encore des libelles français en dur. Aucun audit automatise axe/accessibilite ni
test des quatre dictionnaires sur les parcours principaux n'est present.

## Evaluation de maturite

| Axe                   | Niveau                         | Commentaire                                        |
| --------------------- | ------------------------------ | -------------------------------------------------- |
| Architecture          | Solide                         | Frontieres FSD/domaines backend en place           |
| Tenancy/RBAC          | Solide pour le perimetre teste | Bonne couverture cross-tenant                      |
| Inscriptions          | Avance                         | Coeur persistant, documents et parent a completer  |
| Finance               | Avance mais incomplet          | Encaissement fiable, comptabilite generale absente |
| Frontend operationnel | Mixte                          | F1-F7 reels, nombreux modules secondaires mockes   |
| Securite production   | Partielle                      | Protections testees, activation/runner a confirmer |
| Exploitation          | Absente                        | Pas encore de pilote defendable                    |
| Offline/desktop       | Non commence                   | Seulement une maquette de sync                     |

## Conclusion

Le projet n'est plus un simple prototype: le coeur multi-ecole, scolaire et
financier dispose de contrats et tests reels. Il n'est toutefois pas encore
pret pour une ecole pilote. La prochaine valeur ne vient pas d'ajouter de
nouvelles pages, mais d'activer les protections en production et de construire
les parcours parent et d'exploitation sans faux etats frontend.
