# Finances

## Position generale

La finance est la partie la plus solide du prototype. Elle couvre déjà les besoins centraux d'un premier MVP vendable:

- types de frais;
- affectation des frais par année et classe;
- encaissement;
- répartition d'un paiement sur plusieurs frais;
- caisse, banque et mobile money;
- multi-devise;
- reçus;
- annulation logique;
- suivi des impayés;
- rapports et tableau de bord.

## Frais scolaires

Un `FeeType` définit un frais: inscription, minerval, frais mensuels, etc. Il peut être lié à une `PaymentFrequency`.

Un `FeeAssignment` rend ce frais applicable:

- à toute l'année scolaire si `classId` est nul;
- ou à une classe spécifique;
- avec un montant éventuellement différent du montant par défaut;
- avec date de début, fin, échéance, délais de rappel et retard.

Cette séparation est bonne: elle permet de garder un catalogue de frais et de les appliquer différemment selon année, classe ou section indirectement.

## Paiements

Un paiement:

- appartient à une école, un élève et une année scolaire;
- peut être lié à une inscription;
- arrive sur un compte financier;
- contient le montant appliqué aux frais;
- garde le montant reçu et la monnaie rendue;
- a une méthode: cash, banque, mobile money ou autre;
- reçoit un numéro de reçu configurable;
- contient des allocations vers les frais payés.

L'action `createPaymentAction` vérifie:

- permission `payment.create`;
- école active;
- année scolaire active et non clôturée;
- élève dans l'école;
- compte actif dans l'école;
- frais affectés à l'année active;
- montant reçu suffisant.

Puis elle crée dans une transaction Prisma:

- le paiement;
- les allocations;
- les tenders multi-devise si présents;
- une transaction `IN` liée au paiement.

## Multi-devise

Chaque école a une devise de base. Elle peut accepter d'autres devises via `SchoolCurrency`.

Exemple du seed:

- base USD;
- CDF accepté;
- taux: 1 USD = 2500 CDF.

Lors d'un paiement, les montants reçus dans chaque devise sont convertis vers la base. Le système conserve dans `PaymentTender`:

- devise;
- montant original;
- taux utilisé;
- montant converti.

C'est adapté au contexte RDC, où les écoles peuvent encaisser en USD, CDF, mobile money, banque ou espèces.

## Comptes financiers et caisse

`FinancialAccount` représente:

- caisse physique;
- compte bancaire;
- mobile money.

`Transaction` représente:

- entrée `IN`;
- sortie `OUT`;
- transfert `TRANSFER`.

Les paiements génèrent automatiquement une entrée de caisse. Les sorties et transferts peuvent être saisis séparément dans le module caisse.

La fonction `accountBalance` calcule:

- solde initial;
- plus paiements non annulés;
- plus entrées/transferts entrants;
- moins sorties/transferts sortants.

Point de vigilance: comme un paiement crée aussi une transaction `IN`, le calcul additionne actuellement les paiements et les transactions entrantes. Cela peut doubler les paiements dans certains soldes si les deux sources représentent le même mouvement. Il faut clarifier la règle comptable avant production.

## Impayes et rappels

`getOverdueFees` parcourt les élèves actifs, les frais applicables et les allocations payées. Si la date d'échéance est passée et que le solde du frais reste positif, l'élève ressort comme impayé.

`processFeeReminders` prépare l'envoi de rappels aux parents. La logique existe, mais elle reste à fiabiliser:

- prise en compte exacte des paiements partiels;
- règles de fréquence;
- canal SMS/WhatsApp;
- idempotence plus stricte;
- historique lisible par école.

## Reçus

L'école peut configurer:

- style;
- template;
- logo;
- entête;
- pied de page;
- format de numéro;
- QR code;
- position du QR.

Le modèle est bon pour un premier white-label visible, surtout côté finance. Le white-label du reste de l'application n'est pas encore équivalent.

## Rapports et tableaux de bord

Le tableau de bord affiche:

- trésorerie totale;
- encaissé de l'année;
- restant à percevoir;
- dépenses;
- taux de recouvrement;
- comptes financiers;
- derniers paiements;
- alerte impayés selon permission.

Des rapports par classe, section et année existent dans `src/lib/finance.ts`.

## Fragilites observees

- Risque de double comptage dans `accountBalance`.
- Les calculs de facturé dans certains rapports sont simplifiés et peuvent surcompter les frais selon les classes.
- Les réductions existent dans le modèle, mais leur impact réel sur les soldes n'est pas complètement intégré partout.
- Les échéanciers existent, mais ne semblent pas encore piloter l'encaissement ou les relances de manière complète.
- Les annulations sont logiques, ce qui est bon, mais il faudra une politique claire de remboursement et contrepassation comptable.
