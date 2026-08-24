# Etude du prototype Sky Schoolar

Date d'analyse: 4 juillet 2026

Ce dossier documente ce qui existe réellement dans le prototype actuel de Sky Schoolar. Il ne décrit pas seulement l'idée cible: il distingue les fonctions déjà codées, les règles métier visibles dans le code, les parties partielles, et les écarts à combler avant d'en faire un SaaS vendable aux écoles.

## Documents

| Fichier | Contenu |
| --- | --- |
| [01-etat-reel-prototype.md](01-etat-reel-prototype.md) | Stack, architecture actuelle, modules visibles, niveau de maturité |
| [02-modele-metier-donnees.md](02-modele-metier-donnees.md) | Concepts métier, entités Prisma, séparation par école |
| [03-inscriptions-rdc.md](03-inscriptions-rdc.md) | Gestion des élèves, années scolaires, sections, niveaux, classes, options, inscriptions |
| [04-finances.md](04-finances.md) | Frais, paiements, caisse, multi-devise, reçus, impayés |
| [05-saas-white-label.md](05-saas-white-label.md) | Lecture SaaS/cloud/white-label et écart avec la cible commerciale |
| [06-plateformes-web-desktop-mobile.md](06-plateformes-web-desktop-mobile.md) | Web responsive/PWA, desktop offline-first, mobile plus tard |
| [07-risques-roadmap.md](07-risques-roadmap.md) | Risques, dette prototype, priorités MVP vendable |

## Sources analysées

- `prisma/schema.prisma`
- `prisma/seed.ts`
- `README.md`
- `src/lib/session.ts`
- `src/lib/provision.ts`
- `src/lib/permissions.ts`
- `src/lib/finance.ts`
- `src/lib/money.ts`
- `src/lib/reminders.ts`
- `src/app/(app)/**`
- `src/app/parent/**`
- `src/app/onboarding/**`

## Conclusion courte

Le prototype est déjà plus large qu'un simple test d'inscriptions et finances. Il contient une base multi-école, une séparation des données par `schoolId`, un RBAC par école, une structure scolaire adaptée à la RDC, des frais, paiements, caisse, multi-devise, portail parent, dérogations, import CSV, audit, budget, rapprochement bancaire et reçus PDF.

La base est intéressante, mais elle reste un prototype: certaines règles métier sont simplifiées, quelques flux sont incomplets, le white-label total n'est pas encore modélisé, et la stratégie "cloud mutualisé", "desktop offline synchronisé" et "copie séparée par école" doit être clarifiée avant d'industrialiser.
