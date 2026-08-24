# SaaS, cloud et white-label

## Cible exprimee

La cible produit n'est pas seulement web cloud. Elle doit couvrir plusieurs modes:

1. Version web cloud mutualisée: les écoles utilisent directement l'application sur ton infrastructure, avec domaine ou sous-domaine configurable par école.
2. Version web responsive/PWA: la même application web doit fonctionner correctement sur mobile et tablette, comme une vraie application mobile installable.
3. Version desktop offline-first: une application ordinateur utilisable sans internet, avec synchronisation automatique ou manuelle selon le choix de l'utilisateur.
4. Version white-label dédiée: une école peut avoir sa propre copie séparée, modifiable, avec ajouts/retraits de fonctionnalités.
5. Version mobile native plus tard: application mobile dédiée, à concevoir après stabilisation du produit web/desktop.

Dans les deux cas, l'école doit pouvoir personnaliser fortement l'expérience: logo, couleurs, layout, modules, reçus, libellés et éventuellement domaine.

## Ce qui existe deja

Le prototype contient déjà une base multi-tenant:

- `School` comme tenant logique.
- `schoolId` sur les entités métier.
- `Membership` pour rattacher un utilisateur à une école.
- `activeSchoolId` dans la session.
- switcher d'école.
- RBAC par école.
- provisionnement d'une école avec rôles, permissions, sections, caisse, devise et fréquences.

Il existe aussi une première personnalisation:

- nom, code, adresse, téléphone, email;
- devise de base;
- configuration de reçu;
- logo de reçu;
- entête/pied de reçu;
- format de numéro;
- QR.

## Ce qui n'existe pas encore

Le white-label complet n'est pas encore modélisé:

- pas de table `SchoolBranding` ou équivalent;
- pas de couleurs/thème par école;
- pas de layout configurable;
- pas de logo global dans l'interface staff/parent;
- pas de domaine/sous-domaine par école;
- pas de mapping host -> école;
- pas de modules activables/désactivables par contrat;
- pas de plan d'abonnement;
- pas de séparation entre configuration cloud et configuration copie dédiée.
- pas de modèle de synchronisation offline pour une version desktop.

La navigation est encore codée en dur dans `src/app/(app)/layout.tsx`, filtrée par permission, mais pas par plan/module activé.

## Lecture cloud mutualise

Le modèle actuel correspond surtout à un cloud mutualisé mono-application:

- une base de données;
- plusieurs écoles;
- isolation logique par `schoolId`;
- utilisateurs pouvant appartenir à plusieurs écoles;
- superadmin plateforme possible via `isPlatformAdmin`.

Pour rendre ce modèle vendable, il faudra renforcer:

- scoping systématique de toutes les requêtes;
- tests anti-fuite de données;
- audit;
- sauvegardes par tenant;
- export complet des données d'une école;
- limites par plan;
- observabilité par école.

## Lecture copie separee

La copie séparée n'est pas encore un concept technique dans le repo. Elle pourrait être gérée de plusieurs façons:

| Option | Description | Avantage | Risque |
| --- | --- | --- | --- |
| Instance dédiée même code | Une école a son propre déploiement et sa propre DB. | Isolation forte, personnalisations faciles. | Coût de maintenance et migrations multiples. |
| Fork client | Une branche ou repo client avec modifications spécifiques. | Très flexible. | Dette énorme si beaucoup d'écoles demandent des changements. |
| Core + extensions | Produit central stable, modules personnalisables via flags/plugins. | Scalable commercialement. | Plus complexe à concevoir au départ. |
| Multi-tenant + configuration avancée | Une app unique, tout est piloté par configuration. | Maintenance simple. | Personnalisations profondes plus difficiles. |

Pour ton cas, le meilleur chemin probable est:

- MVP cloud multi-tenant stable;
- web responsive/PWA dès le départ;
- desktop offline-first fondé sur le même coeur métier;
- configuration white-label forte mais contrôlée;
- instances dédiées seulement pour gros clients;
- éviter les forks client tant que possible.

## Lecture desktop offline

La version desktop change fortement l'architecture. Elle ne doit pas être pensée comme une simple page web emballée dans une fenêtre. Elle devra gérer:

- une base locale sur l'ordinateur de l'école;
- une session utilisable sans connexion;
- une file locale de changements;
- une synchronisation vers le serveur quand internet revient;
- un mode automatique ou manuel selon la préférence de l'utilisateur;
- des règles de conflit;
- un journal de synchronisation compréhensible par l'école.

Le point sensible est la finance. Deux postes offline peuvent encaisser en même temps. Il faudra donc garantir:

- numéros de reçus uniques;
- paiements non perdus;
- annulations traçables;
- rapprochement après synchronisation;
- détection des doublons;
- stratégie de résolution si deux appareils modifient le même élève, frais ou inscription.

La bonne approche est de définir un serveur comme source de vérité finale, mais de permettre au desktop de travailler localement avec des identifiants stables, des événements de changement et une synchronisation contrôlée.

## Configuration recommandee a ajouter

Créer progressivement des modèles du type:

- `SchoolDomain`: host, schoolId, type, verifiedAt.
- `SchoolBranding`: logo, favicon, couleurs, police, radius, thème reçu.
- `SchoolFeature`: moduleKey, enabled, limits.
- `SubscriptionPlan`: limites et modules disponibles.
- `SchoolSetting`: clés avancées par école.
- `Device`: appareil desktop autorisé pour une école.
- `SyncBatch`: lot de synchronisation envoyé ou reçu.
- `SyncEvent`: changement local à rejouer côté serveur.
- `SyncConflict`: conflit détecté et statut de résolution.

Le routage devra résoudre l'école par:

- domaine personnalisé;
- sous-domaine;
- ou chemin temporaire en développement.

## Modules et personnalisation

Les permissions ne doivent pas remplacer les modules vendus. Il faut séparer:

- module activé par contrat: l'école y a droit ou pas;
- permission: tel utilisateur peut y accéder ou pas;
- configuration: comment ce module se comporte pour cette école.

Exemple:

- module `finance` activé pour l'école;
- rôle `Caissier` autorisé à `payment.create`;
- configuration: devises acceptées USD/CDF, reçu compact, QR désactivé.

## Point strategique

Le white-label à 100% est séduisant commercialement, mais dangereux techniquement si chaque école obtient un produit différent. Il vaut mieux définir un noyau standard fort, puis permettre:

- branding;
- activation de modules;
- textes et formats;
- workflows paramétrables;
- rapports personnalisés;
- extensions dédiées pour clients premium.

Pour le desktop offline, le même principe s'applique: éviter un deuxième produit séparé. Le coeur métier doit rester commun, même si l'interface desktop et la couche de stockage/synchronisation sont spécifiques.
