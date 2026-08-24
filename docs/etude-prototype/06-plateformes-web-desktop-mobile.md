# Plateformes: web, desktop et mobile

## Vision produit

Le produit doit avancer par étapes:

1. Web cloud responsive, utilisable sur ordinateur, tablette et téléphone.
2. Desktop offline-first, utilisable sans internet avec synchronisation automatique ou manuelle.
3. Mobile native plus tard, quand les usages et modules seront stabilisés.

Cette décision est importante: la première application mobile ne doit pas forcément être native. La version web doit être pensée comme une PWA pour couvrir rapidement les usages mobiles des écoles et parents.

## Version web responsive / PWA

La version web est la priorité immédiate. Elle doit être:

- responsive dès le départ;
- installable comme PWA;
- rapide sur téléphone;
- utilisable sur réseaux instables;
- adaptée aux écrans tactiles;
- compatible avec les workflows parent et staff.

La PWA peut couvrir en premier:

- portail parent;
- consultation des soldes;
- demandes de dérogation;
- inscription en ligne;
- reçu consultable/téléchargeable;
- notifications web si supportées.

Pour le staff, la PWA doit surtout permettre la consultation et quelques actions simples. Les opérations lourdes comme configuration académique, rapports et rapprochement bancaire resteront plus confortables sur desktop/web large.

## Version desktop offline-first

La version desktop doit répondre à un besoin terrain: une école peut travailler même sans connexion stable.

Fonctions attendues:

- démarrage sans internet;
- base locale chiffrée ou au minimum protégée;
- connexion utilisateur locale;
- création élèves/inscriptions;
- encaissements;
- impression ou génération de reçus;
- consultation des soldes;
- synchronisation automatique quand internet revient;
- synchronisation manuelle sur demande;
- historique de synchronisation.

## Mode de synchronisation

Le serveur cloud doit rester la source de vérité finale. Le desktop garde une copie locale et envoie des changements.

Principe recommandé:

- chaque appareil desktop a un identifiant `deviceId`;
- chaque action locale crée un événement;
- les événements sont envoyés par lots;
- le serveur valide, applique ou rejette;
- le desktop reçoit les corrections et conflits.

Exemples d'événements:

- `student.created`
- `enrollment.created`
- `payment.created`
- `payment.voided`
- `guardian.linked`
- `fee.updated`

## Synchronisation automatique ou manuelle

L'utilisateur doit pouvoir choisir:

- automatique: l'application synchronise dès qu'internet est disponible;
- manuelle: l'utilisateur lance lui-même la synchronisation.

Même en mode automatique, il faut afficher:

- dernière synchronisation réussie;
- nombre de changements en attente;
- erreurs éventuelles;
- conflits à résoudre.

## Conflits a prevoir

Les conflits les plus probables:

- deux appareils créent un élève similaire;
- un paiement est enregistré sur un frais modifié entre-temps;
- un paiement est annulé pendant qu'un autre appareil synchronise;
- une classe ou une année scolaire a été clôturée côté serveur;
- deux appareils utilisent une séquence de reçu incompatible.

Pour réduire les conflits:

- utiliser des IDs générés côté client;
- réserver des plages de numéros de reçus par appareil;
- interdire certaines opérations offline si elles sont trop risquées;
- synchroniser les paramètres critiques avant encaissement;
- conserver un audit complet.

## Donnees a autoriser offline

Offline recommandé dès le départ:

- élèves;
- inscriptions;
- classes/niveaux;
- frais applicables;
- paiements;
- reçus;
- comptes financiers nécessaires à l'encaissement.

Offline à éviter au début:

- gestion complète des rôles;
- changement de devise de base;
- suppression de structure académique;
- clôture d'année;
- rapprochement bancaire;
- configuration white-label.

Ces actions doivent rester côté serveur au début pour limiter les incohérences.

## Mobile native plus tard

La mobile native arrivera après validation des usages. Elle pourra être utile pour:

- parents;
- notifications push;
- paiements mobiles;
- messagerie école-parent;
- consultation rapide;
- justificatifs/documents avec caméra.

Mais pour le MVP, la PWA est plus rationnelle: elle évite de maintenir trop tôt trois clients différents.

## Choix technique a definir plus tard

Pour le desktop, il faudra choisir une enveloppe technique:

- Electron;
- Tauri;
- ou autre solution desktop.

Le choix dépendra de la priorité:

- vitesse de développement;
- taille de l'application;
- sécurité locale;
- accès imprimante/fichiers;
- facilité de mise à jour.

Le plus important n'est pas l'enveloppe, mais le contrat de synchronisation et la séparation claire entre logique métier, stockage local et API serveur.
