# Brief UI complet pour développement initial

Date: 5 juillet 2026
Statut: document de travail pour générer/construire l'interface

Ce document décrit ce que l'IA ou le développeur doit construire pour la première version UI de Sky Schoolar. L'objectif est de créer **toute l'interface visuelle et les parcours principaux**, avec données mockées, avant d'ajouter l'API, la base de données et la logique métier complète.

Le layout visuel sera fourni séparément à partir d'un design généré par Lovable. L'IA devra reprendre ce layout et remplacer les composants shadcn par **jk-ui**.

## 1. Objectif de cette phase

Construire une UI complète et navigable pour:

- valider le layout global;
- valider l'organisation des pages;
- tester les workflows principaux;
- vérifier le responsive/PWA;
- préparer la future intégration API/sync;
- éviter de bloquer le design sur la logique backend.

Cette phase doit fonctionner avec:

- données mockées;
- états factices mais réalistes;
- actions UI non persistées ou persistées localement seulement;
- navigation complète;
- formulaires complets;
- panels, sheets, modals et empty states.

## 2. Stack UI cible

- React 19
- TanStack Start
- TanStack Router
- jk-ui
- React Aria Components via jk-ui
- Tailwind CSS 4
- Phosphor icons via jk-ui/Iconify setup

Important:

- ne pas utiliser shadcn comme couche finale;
- remplacer les composants shadcn du design Lovable par jk-ui;
- ne pas inventer de composants jk-ui inexistants;
- installer/utiliser les composants jk-ui documentés;
- garder une structure compatible web et desktop Tauri.

## 3. Règles jk-ui

La librairie jk-ui fournit des composants React basés sur `react-aria-components`.

Installation attendue dans le projet cible:

```bash
npx jk-ui-cli@latest init
npx shadcn add @jk-ui/base
```

Puis installer les composants nécessaires:

```bash
npx shadcn add @jk-ui/button
npx shadcn add @jk-ui/card
npx shadcn add @jk-ui/input
npx shadcn add @jk-ui/text-field
npx shadcn add @jk-ui/select
npx shadcn add @jk-ui/checkbox
npx shadcn add @jk-ui/radio
npx shadcn add @jk-ui/switch
npx shadcn add @jk-ui/table
npx shadcn add @jk-ui/badge
npx shadcn add @jk-ui/avatar
npx shadcn add @jk-ui/modal
npx shadcn add @jk-ui/dialog
npx shadcn add @jk-ui/sheet
npx shadcn add @jk-ui/popover
npx shadcn add @jk-ui/dropdown
npx shadcn add @jk-ui/tabs
npx shadcn add @jk-ui/tooltip
npx shadcn add @jk-ui/disclosure
npx shadcn add @jk-ui/alert
npx shadcn add @jk-ui/callout
npx shadcn add @jk-ui/progress-bar
npx shadcn add @jk-ui/skeleton
npx shadcn add @jk-ui/search-field
npx shadcn add @jk-ui/input-date
npx shadcn add @jk-ui/textarea
npx shadcn add @jk-ui/file-trigger
npx shadcn add @jk-ui/drop-zone
npx shadcn add @jk-ui/command-menu
```

Règles de composition:

- importer depuis `@/components/jk/{component}`;
- utiliser `cx()` depuis `@/lib/utils` pour fusionner les classes;
- utiliser `onPress` sur les boutons jk-ui/RAC quand disponible;
- utiliser `aria-label` sur les boutons icônes;
- utiliser les composants jk-ui pour formulaires, overlays, tables et feedback;
- garder les couleurs via tokens sémantiques, pas en dur partout.

## 4. Principe de layout général

Le layout cible est un dashboard SaaS opérationnel, dense et professionnel.

Sur desktop:

```text
┌───────┬────────────────────┬───────────────────────────┬───────────────────┐
│ Rail  │ Sidebar module     │ Zone principale            │ Panneau détail    │
│ icons │ vues/filtres       │ table, cards, formulaires  │ contexte/action   │
└───────┴────────────────────┴───────────────────────────┴───────────────────┘
```

Zones:

1. **Rail global**: navigation principale par icônes.
2. **Sidebar module**: vues, filtres, catégories du module actif.
3. **Main content**: table, liste, dashboard ou formulaire.
4. **Detail panel**: détails de l'élément sélectionné et actions rapides.

Sur mobile/PWA:

- rail remplacé par bottom nav ou header compact;
- sidebar module dans un sheet;
- table remplacée par cards compactes;
- détail en page pleine ou sheet;
- actions principales en footer sticky.

## 5. Shell applicatif

Créer un shell commun pour l'app staff:

- `AppShell`
- `GlobalIconRail`
- `ModuleSidebar`
- `TopBar`
- `MainContent`
- `DetailPanel`
- `SyncStatusIndicator`
- `SchoolSwitcher`
- `UserMenu`
- `CommandMenu`

Éléments du shell:

- logo école/app;
- école active;
- statut sync: `Synchronisé`, `3 changements en attente`, `Hors ligne`;
- recherche globale;
- bouton command menu;
- menu utilisateur;
- navigation module.

## 6. Routes principales

Routes publiques:

```text
/login
/forgot-password
/schools/:schoolSlug/enroll
/schools/:schoolSlug/enroll/success
/parent/login
/parent/register
```

Routes staff:

```text
/app/:schoolSlug/dashboard
/app/:schoolSlug/students
/app/:schoolSlug/students/:id
/app/:schoolSlug/enrollments
/app/:schoolSlug/payments
/app/:schoolSlug/fees
/app/:schoolSlug/cashbook
/app/:schoolSlug/accounts
/app/:schoolSlug/guardians
/app/:schoolSlug/derogations
/app/:schoolSlug/reports
/app/:schoolSlug/academic
/app/:schoolSlug/school-years
/app/:schoolSlug/users
/app/:schoolSlug/roles
/app/:schoolSlug/settings
/app/:schoolSlug/sync
```

Routes desktop spécifiques:

```text
/setup/local-server
/connect-server
/settings/local
/sync/diagnostics
/backup
/printer
```

## 7. Pages publiques

### 7.1 Login staff

Créer une page simple:

- email;
- mot de passe;
- se souvenir de moi;
- mot de passe oublié;
- bouton connexion;
- état loading;
- état erreur.

Composants:

- `Card`
- `TextField`
- `Input`
- `Checkbox`
- `Button`
- `Alert`

### 7.2 Formulaire public d'inscription

Page importante. Elle doit être très claire et utilisable sur téléphone.

Étapes:

1. Choisir type de demande:
   - Inscription;
   - Réinscription;
   - Inscription spéciale.
2. Informations élève.
3. Informations parent/tuteur.
4. Classe/niveau demandé.
5. Documents.
6. Confirmation.

Pour `INSCRIPTION`:

- prénom;
- nom;
- genre;
- date de naissance;
- lieu de naissance;
- classe demandée;
- parent/tuteur;
- téléphone;
- email optionnel;
- adresse optionnelle;
- documents.

Pour `REINSCRIPTION`:

- matricule;
- classe précédente;
- nouvelle classe demandée;
- date de naissance;
- téléphone parent/tuteur;
- code de réinscription optionnel.

Pour `INSCRIPTION_SPECIALE`:

- identité élève;
- école de provenance;
- dernière classe suivie;
- classe demandée;
- motif de transfert;
- documents: bulletin, attestation, certificat de transfert, acte de naissance.

Composants:

- `RadioGroup`
- `TextField`
- `Select`
- `InputDate`
- `Textarea`
- `FileTrigger`
- `DropZone`
- `Button`
- `Callout`
- `ProgressBar`

### 7.3 Page succès inscription

Afficher:

- numéro de demande;
- message de confirmation;
- prochaine étape;
- bouton télécharger récépissé si prévu;
- proposition de créer un compte parent.

## 8. Dashboard staff

Page d'accueil opérationnelle.

Blocs:

- KPIs:
  - élèves actifs;
  - inscriptions en attente;
  - encaissé aujourd'hui;
  - impayés;
  - changements non synchronisés.
- graphique encaissements;
- liste paiements récents;
- inscriptions récentes;
- alertes impayés;
- statut sync.

Composants:

- `Card`
- `Badge`
- `AreaChart` ou `BarChart`
- `Table`
- `ProgressBar`
- `Alert`
- `Callout`

## 9. Module élèves

### Page liste élèves

Layout:

- sidebar: vues par statut, section, classe;
- main: table élèves;
- detail panel: fiche rapide élève.

Table:

- matricule;
- nom complet;
- genre;
- classe active;
- parent;
- solde;
- statut;
- sync status.

Actions:

- nouvel élève;
- importer;
- filtrer;
- ouvrir détail;
- lier parent.

Detail panel:

- identité;
- classe actuelle;
- parents/tuteurs;
- solde financier;
- historique inscriptions;
- paiements récents;
- actions rapides.

Modals/sheets:

- créer élève;
- modifier élève;
- lier parent;
- inscrire dans une classe;
- désactiver élève.

## 10. Module inscriptions

### Page liste inscriptions

Vues:

- toutes;
- brouillons;
- en attente;
- à compléter;
- validées;
- rejetées;
- actives;
- inscription;
- réinscription;
- inscription spéciale.

Table:

- numéro dossier;
- type demande;
- élève;
- parent/téléphone;
- classe demandée;
- origine;
- statut;
- date soumission.

Detail panel:

- résumé demande;
- données élève;
- données parent;
- documents;
- notes internes;
- timeline;
- actions.

Actions:

- valider;
- demander complément;
- rejeter;
- activer;
- assigner classe;
- télécharger dossier.

Modals:

- demander complément;
- rejet avec raison;
- validation finale;
- assignation classe;
- aperçu document.

## 11. Module paiements

### Page liste paiements

Vues:

- tous les paiements;
- aujourd'hui;
- partiels;
- annulés;
- impayés;
- espèces;
- banque;
- mobile money;
- non synchronisés.

Table:

- reçu;
- date;
- élève;
- classe;
- frais;
- montant;
- méthode;
- compte;
- statut;
- sync status.

Detail panel:

- numéro reçu;
- statut;
- élève;
- classe;
- allocations;
- montant dû/payé/solde;
- méthode;
- compte;
- tenders multi-devise;
- timeline;
- actions.

Actions:

- nouveau paiement;
- imprimer reçu;
- télécharger PDF;
- annuler paiement;
- encaisser solde;
- envoyer rappel.

Modals/sheets:

- nouveau paiement;
- confirmation annulation;
- aperçu reçu;
- choix imprimante;
- détail multi-devise.

## 12. Module frais scolaires

Pages:

- types de frais;
- affectations par année/classe;
- fréquences;
- réductions/bourses.

Tables:

- nom frais;
- fréquence;
- montant par défaut;
- actif;
- classes concernées;
- échéance.

Formulaires:

- créer type de frais;
- affecter frais à classe/année;
- configurer échéance;
- créer réduction;
- appliquer réduction.

Composants:

- `Tabs`
- `Table`
- `NumberField`
- `Select`
- `Switch`
- `InputDate`
- `Modal`

## 13. Module caisse

Pages:

- mouvements;
- comptes financiers;
- transferts;
- sorties;
- rapprochement simple.

Table mouvements:

- date;
- type;
- compte source;
- compte destination;
- catégorie;
- montant;
- créé par;
- statut sync.

Actions:

- entrée manuelle;
- sortie;
- transfert;
- annuler mouvement;
- exporter.

Panels:

- détail mouvement;
- timeline;
- lien paiement si mouvement généré par paiement.

## 14. Module parents/tuteurs

Pages:

- liste parents;
- demandes de liaison;
- détail parent.

Table:

- nom;
- téléphone;
- email;
- enfants liés;
- statut compte;
- dernière activité.

Modals:

- créer parent;
- lier enfant;
- approuver demande;
- rejeter demande;
- générer code de liaison.

## 15. Module dérogations

Vues:

- en attente;
- approuvées;
- rejetées;
- expirées.

Table:

- élève;
- parent;
- montant concerné;
- nouvelle date demandée;
- raison;
- statut.

Detail panel:

- demande;
- contexte financier;
- historique paiements;
- note admin;
- actions approuver/rejeter.

Modals:

- approuver avec conditions;
- rejeter avec raison.

## 16. Structure académique

Pages:

- sections;
- niveaux;
- classes;
- options;
- progression.

UI attendue:

- vue arborescente section -> niveaux -> classes;
- formulaires latéraux;
- actions de création rapide;
- badges capacité;
- indicateur classes avec élèves.

Formulaires:

- créer niveau;
- créer classe;
- créer option;
- activer/désactiver section;
- définir niveau suivant.

## 17. Années scolaires

Pages:

- liste années;
- détail année;
- période d'inscription;
- clôture;
- réinscription massive.

UI:

- table années;
- badge active/clôturée;
- formulaire dates;
- assistant clôture;
- assistant réinscription.

Modals:

- créer année;
- activer année;
- clôturer année;
- rouvrir année;
- confirmer réinscription massive.

## 18. Rapports

Pages initiales:

- rapport paiements;
- impayés;
- recouvrement par classe;
- recouvrement par section;
- export.

UI:

- filtres période;
- filtre classe;
- KPI;
- chart;
- table exportable.

Composants:

- `Tabs`
- `Select`
- `InputDate`
- `Card`
- `BarChart`
- `LineChart`
- `Table`

## 19. Paramètres

Pages:

- informations école;
- branding;
- reçus;
- devises;
- utilisateurs;
- rôles/permissions;
- sync/local;
- desktop/imprimante.

Formulaires:

- nom école;
- logo;
- couleurs;
- devise de base;
- devises acceptées;
- format reçu;
- QR reçu;
- rôles;
- permissions;
- mode sync automatique/manuel.

## 20. Page sync

Page très importante pour desktop et cloud.

Afficher:

- statut général;
- dernière synchronisation;
- nombre d'événements en attente;
- erreurs;
- conflits;
- appareil actuel;
- serveur local connecté;
- bouton synchroniser maintenant.

Tables:

- événements en attente;
- historique de sync;
- conflits.

Actions:

- synchroniser maintenant;
- réessayer erreur;
- résoudre conflit;
- exporter diagnostic.

## 21. Composants métier à créer

Créer des composants métier au-dessus de jk-ui:

- `StatusBadge`
- `SyncStatusBadge`
- `MoneyAmount`
- `StudentIdentity`
- `GuardianIdentity`
- `ClassBadge`
- `PaymentMethodBadge`
- `ReceiptPreview`
- `DocumentList`
- `Timeline`
- `ActionFooter`
- `DetailPanelHeader`
- `DataTableToolbar`
- `ModuleViewList`
- `EmptyState`
- `ConfirmActionModal`
- `FormSection`
- `FieldGrid`

Ces composants doivent composer jk-ui, pas remplacer jk-ui.

## 22. États UI à prévoir partout

Chaque page importante doit avoir:

- loading;
- skeleton;
- empty state;
- error state;
- unauthorized state;
- offline state si pertinent;
- pending sync state;
- selected row state;
- disabled action state;
- confirmation destructive.

## 23. Modals et overlays globaux

Créer:

- command menu;
- confirmation destructive;
- preview document;
- preview reçu;
- import CSV;
- export;
- filtre avancé;
- aide rapide;
- switch école;
- profil utilisateur;
- résolution conflit sync.

Utiliser:

- `Modal` pour workflows centraux;
- `Dialog` pour confirmations;
- `Sheet` pour filtres/détails sur mobile;
- `Popover` pour menus contextuels;
- `Tooltip` pour icônes seules.

## 24. Données mockées

Créer des fixtures réalistes:

- écoles;
- années scolaires;
- sections/niveaux/classes/options;
- élèves;
- parents;
- inscriptions;
- frais;
- paiements;
- comptes;
- mouvements caisse;
- dérogations;
- sync events;
- utilisateurs/roles.

Les données doivent refléter la RDC:

- USD/CDF;
- mobile money;
- sections Maternelle/Primaire/Secondaire;
- humanités/options;
- noms réalistes;
- classes comme `1ère Primaire A`, `7ème A`, `1ère Informatique`.

## 25. Responsive

Desktop:

- layout complet avec rail, sidebar, main, detail panel.

Tablette:

- sidebar repliable;
- détail en sheet;
- tables moins larges.

Mobile/PWA:

- bottom nav ou header compact;
- listes en cards;
- filtres en sheet;
- détail pleine page;
- actions sticky;
- formulaires en étapes.

## 26. Ce qu'il ne faut pas faire

- ne pas créer une landing page marketing;
- ne pas dépendre de shadcn final;
- ne pas mélanger logique API réelle et UI mockée dans cette phase;
- ne pas inventer des composants jk-ui;
- ne pas mettre toutes les données dans un store global;
- ne pas cacher les actions critiques;
- ne pas rendre le mobile inutilisable avec des tables trop larges;
- ne pas utiliser des couleurs hardcodées partout.

## 27. Livrable attendu

À la fin de cette phase UI, on doit pouvoir naviguer dans une application complète:

- login;
- dashboard;
- élèves;
- inscriptions;
- paiements;
- frais;
- caisse;
- parents;
- dérogations;
- structure académique;
- années scolaires;
- rapports;
- paramètres;
- sync;
- formulaire public d'inscription;
- portail parent minimal.

L'interface doit être belle, cohérente, responsive, et prête à recevoir l'API Adonis/Tuyau plus tard.
