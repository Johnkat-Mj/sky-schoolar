# Dashboard Layout Design Guide

Reference visuelle: `/Users/mac/Documents/design-saas-todo.webp`

Ce guide analyse le dashboard de reference et le transforme en direction de design pour Sky Schoolar. L'objectif n'est pas de copier l'interface ticketing, mais de reprendre sa composition: application SaaS dense, claire, operable rapidement, avec navigation, liste principale et panneau detail.

## 1. Intention generale

Le layout est concu pour un outil de travail quotidien. Il privilegie:

- densite d'information;
- navigation rapide;
- lecture en colonnes;
- actions contextuelles;
- detail sans quitter la liste;
- hierarchie tres calme, sans hero, illustration ou decoration inutile.

Pour Sky Schoolar, ce style convient surtout aux modules:

- paiements;
- inscriptions;
- eleves;
- frais;
- caisse;
- derogations;
- rapports operationnels;
- rapprochement bancaire.

## 2. Structure globale

Le dashboard est compose de quatre zones verticales:

1. **Icon rail**: barre laterale tres compacte avec icones globales.
2. **Navigation contextuelle**: filtres, vues, categories et groupes de navigation du module actif.
3. **Surface principale**: table/liste dense avec toolbar, recherche, filtres et pagination.
4. **Panneau detail**: fiche de l'element selectionne avec actions, resume, statut et activite.

Representation:

```text
┌──────────────────────────────────────────────────────────────────────┐
│ App shell                                                            │
│ ┌────┬────────────────┬──────────────────────────────┬────────────┐ │
│ │Rail│ Module sidebar │ Main list / table             │ Details    │ │
│ │56px│ 260-300px      │ fluid                         │ 320-380px  │ │
│ └────┴────────────────┴──────────────────────────────┴────────────┘ │
└──────────────────────────────────────────────────────────────────────┘
```

## 3. Dimensions recommandees

| Zone | Largeur desktop | Role |
| --- | ---: | --- |
| Icon rail | 56-64px | Navigation globale, app switch, settings, logout |
| Module sidebar | 260-320px | Vues, filtres, categories, priorites |
| Main content | Flexible, min 560px | Table ou liste principale |
| Detail panel | 340-400px | Detail et actions sur l'element actif |

La largeur totale fonctionne bien a partir d'environ 1280px. Sur 1024px, le panneau detail doit pouvoir se masquer. Sur mobile, la structure devient une navigation par vues empilees.

## 4. Shell visuel

Le dashboard de reference est place dans un grand conteneur blanc arrondi sur un fond gris clair. Pour une vraie app, eviter de donner l'impression d'une carte decorative geante sur desktop. On peut garder:

- fond general gris tres clair;
- surfaces blanches;
- bordures fines;
- coins legerement arrondis;
- ombres tres discretes seulement pour les overlays.

Tokens recommandes:

```text
Background app: #F3F4F6 ou #F5F6F8
Surface: #FFFFFF
Surface muted: #F8FAFC
Border: #E5E7EB
Text primary: #111827
Text secondary: #6B7280
Text muted: #9CA3AF
Accent: bleu principal configurable par ecole
Radius surface: 12-16px max pour shell
Radius controls: 8-10px
Radius badges: 6-8px
```

Pour Sky Schoolar, l'accent doit venir du branding de l'ecole, mais l'interface ne doit pas devenir monochrome. Garder les couleurs statut independantes.

## 5. Icon rail

Le rail de gauche contient uniquement des icones. Il sert a changer de grand domaine:

- Tableau de bord;
- Scolarite;
- Inscriptions;
- Finance;
- Rapports;
- Administration;
- Parametres;
- Profil/session.

Regles:

- icones seules, avec tooltip au hover;
- un seul item actif;
- taille bouton 36-40px;
- espacement vertical regulier;
- logo en haut;
- actions compte/settings en bas.

Sur mobile, ce rail devient une bottom navigation ou un menu compact, pas une colonne permanente.

## 6. Sidebar de module

La deuxieme colonne est contextuelle au module actif. Dans la reference, elle contient:

- titre du module;
- menu d'options;
- sections pliables;
- compteurs;
- item actif avec barre bleue;
- badges de volume;
- categories et priorites.

Adaptation Sky Schoolar:

### Module paiements

- Tous les paiements;
- Aujourd'hui;
- En attente de validation;
- Annules;
- Par mode: cash, banque, mobile money;
- Par compte financier;
- Impayes;
- Trop-percus ou monnaie rendue.

### Module inscriptions

- Toutes;
- Brouillons;
- En attente;
- A completer;
- Validees;
- Rejetees;
- Actives;
- Origine: staff / parent en ligne.

### Module eleves

- Tous;
- Actifs;
- Inactifs;
- Par section;
- Par niveau;
- Par classe;
- Avec solde restant;
- Sans parent lie.

Regles:

- garder les libelles courts;
- afficher les compteurs uniquement s'ils aident a agir;
- eviter plus de 3 groupes ouverts a la fois;
- conserver une barre active verticale pour l'item selectionne.

## 7. Zone principale

La zone centrale est la surface de travail. Dans la reference:

- en-tete simple avec titre;
- recherche centrale;
- boutons d'outils a droite;
- table dense;
- lignes de hauteur reguliere;
- checkbox a gauche;
- statut et categorie sous forme de badges;
- pagination en bas.

Pour Sky Schoolar, cette zone doit devenir le pattern standard des listes.

### Table standard

Colonnes typiques pour paiements:

- selection;
- numero recu;
- date;
- eleve;
- classe;
- frais;
- montant;
- methode;
- statut;
- action/detail.

Colonnes typiques pour inscriptions:

- selection;
- numero/dossier;
- eleve;
- classe demandee;
- origine;
- statut;
- date de soumission;
- action/detail.

Colonnes typiques pour eleves:

- selection;
- matricule;
- nom complet;
- classe active;
- parent/tuteur;
- solde;
- statut;
- action/detail.

### Regles de table

- hauteur ligne: 44-52px;
- header sticky si la liste est longue;
- texte principal en 14px;
- secondary text en 12-13px;
- tronquer les textes longs avec ellipsis;
- ne pas surcharger les lignes avec trop de boutons;
- action principale dans le panneau detail, pas dans chaque ligne;
- ligne selectionnee avec fond tres leger.

## 8. Recherche, filtres et actions

La toolbar doit contenir:

- titre de la vue;
- recherche;
- filtres;
- tri;
- action primaire si necessaire.

Exemple paiements:

- recherche par eleve, matricule, numero de recu;
- filtre date, classe, frais, mode de paiement, compte;
- action primaire: "Nouveau paiement".

Exemple inscriptions:

- recherche par nom, matricule, parent;
- filtre statut, classe, origine, date;
- action primaire: "Nouvelle inscription".

Regle importante: la recherche ne doit pas prendre toute la largeur sur mobile. Elle devient un bouton ouvrant un champ ou une barre plein ecran.

## 9. Badges et statuts

Le design utilise beaucoup de badges calmes. Ils doivent rester lisibles et semantiques.

Statuts recommandes:

| Statut | Couleur |
| --- | --- |
| Actif / Ouvert / Paye | Vert |
| En attente / Partiel | Jaune ou ambre |
| Rejete / Annule / En retard | Rouge |
| Termine / Resolue / Cloture | Bleu |
| Brouillon / Inactif | Gris |
| Escalade / Critique | Rouge soutenu ou rose |

Les badges doivent:

- avoir un fond pastel;
- texte plus fonce;
- hauteur 24-28px;
- pas de couleur pure agressive;
- ne pas dependre uniquement de la couleur: garder un libelle clair.

## 10. Panneau detail

Le panneau droit est l'element le plus important du layout. Il permet de consulter et agir sans quitter la liste.

Structure:

1. Header detail: identifiant, statut, menu.
2. Resume proprietaire: personne, contact, avatar ou initiales.
3. Bloc synthese: montant, statut, contexte, alerte.
4. Bloc aide/action: recommandations, checklist, documents ou informations.
5. Timeline: historique.
6. Footer sticky: actions principales.

Adaptation paiements:

- numero de recu;
- statut: valide, annule;
- eleve et classe;
- montant applique;
- montant recu et monnaie rendue;
- methode et compte;
- allocations par frais;
- bouton imprimer/telecharger recu;
- bouton annuler avec raison;
- timeline: creation, impression, annulation, synchro desktop.

Adaptation inscriptions:

- numero de dossier;
- statut workflow;
- eleve;
- parent/tuteur;
- classe demandee;
- documents;
- remarques;
- bouton valider, demander complement, rejeter, activer.

Adaptation impayes:

- eleve;
- classe;
- frais dus;
- montant paye;
- solde;
- jours de retard;
- derogations existantes;
- bouton envoyer rappel, accorder delai, enregistrer paiement.

## 11. Timeline

La timeline doit donner la confiance operationnelle:

- qui a fait quoi;
- quand;
- sur quel appareil;
- avec quel resultat.

Pour la future version desktop offline, ajouter explicitement les evenements de synchronisation:

- paiement cree offline;
- synchronisation envoyee;
- synchronisation acceptee;
- conflit detecte;
- conflit resolu.

## 12. Footer d'action

La reference garde des actions fixes en bas du panneau detail. C'est excellent pour les workflows metier.

Regles:

- action destructive a gauche ou en secondaire;
- action primaire a droite;
- footer sticky;
- libelles courts;
- confirmation obligatoire pour actions sensibles.

Exemples:

- Paiement: "Annuler" + "Imprimer recu".
- Inscription: "Rejeter" + "Valider".
- Impaye: "Accorder delai" + "Encaisser".

## 13. Responsive et PWA

Sur mobile, ne pas essayer d'afficher les 4 colonnes. Transformer le layout en navigation progressive:

1. Liste des modules ou vue active.
2. Filtres dans un drawer.
3. Liste principale en cards compactes.
4. Detail en page pleine ou bottom sheet.

Breakpoints recommandes:

| Largeur | Comportement |
| --- | --- |
| < 768px | Une seule colonne, liste en cards, detail pleine page |
| 768-1023px | Rail ou top nav + liste; sidebar et detail en drawers |
| 1024-1279px | Sidebar compacte + liste; detail masquable |
| >= 1280px | Layout complet 4 zones |

Sur PWA, prioriser:

- consultation;
- recherche;
- encaissement simple;
- inscription parent;
- recu;
- actions rapides.

## 14. Desktop offline

Le layout est tres compatible avec une version desktop offline. Il faut juste ajouter des signaux de synchronisation:

- badge "Offline" ou "Synchronise";
- compteur de changements en attente;
- etat par ligne si l'element n'est pas encore synchronise;
- timeline de synchro dans le panneau detail;
- bouton "Synchroniser maintenant".

Ne pas mettre ces signaux partout. Un indicateur global dans le header + un statut local dans les lignes concernees suffit.

## 15. Regles de composition pour Sky Schoolar

- Favoriser les listes denses avec panneau detail.
- Eviter les grandes cartes marketing dans les modules operationnels.
- Garder les actions principales contextuelles.
- Ne pas faire quitter la liste pour chaque consultation.
- Utiliser les badges pour statuts, pas pour tout.
- Conserver une hierarchie calme: titre, filtres, table, detail.
- Garder les modules financiers plus stricts et moins decoratifs.
- Utiliser le branding ecole comme accent, pas comme peinture totale de l'interface.

## 16. A ne pas faire

- Ne pas empiler des cards dans des cards.
- Ne pas transformer le dashboard en landing page.
- Ne pas mettre trop de couleurs concurrentes.
- Ne pas afficher tous les filtres sur mobile.
- Ne pas cacher les actions critiques dans un menu inaccessible.
- Ne pas ouvrir une nouvelle page pour chaque ligne si un panneau detail suffit.
- Ne pas utiliser uniquement des icones sans tooltips.
- Ne pas rendre le panneau detail indispensable sur mobile.

## 17. Pattern cible

Le pattern cible pour Sky Schoolar:

```text
Module actif
├─ Rail global
├─ Sidebar de vues et filtres
├─ Liste centrale
│  ├─ Toolbar
│  ├─ Recherche/filtres
│  ├─ Table ou cards
│  └─ Pagination
└─ Detail contextuel
   ├─ Identite/statut
   ├─ Resume metier
   ├─ Donnees importantes
   ├─ Historique
   └─ Actions sticky
```

Ce layout doit devenir le standard des modules operationnels. Il donne une experience mature, rapide et vendable, surtout pour une application de gestion scolaire ou les utilisateurs doivent traiter beaucoup de dossiers, paiements et inscriptions chaque jour.
