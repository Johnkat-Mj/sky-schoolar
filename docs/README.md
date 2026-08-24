# Documentation Sky Schoolar

Date de mise a jour: 21 aout 2026

Ce dossier est la source de verite documentaire du projet. L'etat reel du
code prime toujours sur une ancienne intention de conception.

Tout agent de code doit commencer par le
[`AGENTS.md` racine](../AGENTS.md), qui definit la methode d'intervention, les
garde-fous architecturaux et la transmission attendue.

## Lecture recommandee

1. [Guide des agents](../AGENTS.md)
2. [Vision produit](./PROJECT_DESCRIPTION.md)
3. [Etat actuel verifie](./status/01-audit-etat-actuel.md)
4. [Matrice fonctionnelle](./status/02-matrice-fonctionnelle.md)
5. [Roadmap restante](./status/03-roadmap-restante.md)
6. [Bootstrap local](./bootstrap.md)

## Sources actives

| Sujet               | Document                                                           | Role                                         |
| ------------------- | ------------------------------------------------------------------ | -------------------------------------------- |
| Intervention agent  | [AGENTS.md](../AGENTS.md)                                          | Methode, garde-fous et transmission          |
| Produit             | [PROJECT_DESCRIPTION.md](./PROJECT_DESCRIPTION.md)                 | Perimetre et principes durables              |
| Architecture        | [Decisions](./work-plan/01-decisions-architecture.md)              | ADR encore applicables                       |
| Frontend            | [Architecture frontend](./work-plan/02-architecture-frontend.md)   | Regles FSD, Query, i18n et routing           |
| Backend             | [Architecture backend](./work-plan/03-architecture-backend.md)     | Monolithe modulaire, tenancy et transactions |
| Architecture future | [Architecture cible](./architecture/01-plan-architecture-cible.md) | PWA, desktop et synchronisation future       |
| Onboarding          | [Onboarding ecole](./work-plan/05-onboarding-ecole.md)             | Workflow persistant implemente               |
| API                 | [Contrats API](./backend/04-contrats-api.md)                       | Contrats exposes et limites connues          |
| Erreurs             | [Codes d'erreur](./backend/06-codes-erreur-api.md)                 | Catalogue stable public                      |
| Exploitation locale | [Bootstrap](./bootstrap.md)                                        | Installation et verification                 |
| Generation          | [Fichiers generes](./generated-files.md)                           | Politique de versionnement                   |
| UI                  | [Guide dashboard](./design-guides/dashboard-layout-guide.md)       | Reference visuelle durable                   |

## Regles de maintenance

- Toute tranche met a jour la matrice et la roadmap dans le meme changement.
- Une capacite n'est marquee `Termine` que si backend, frontend, permissions,
  erreurs, i18n et tests sont relies lorsque ces couches s'appliquent.
- Une route visuellement complete mais alimentee par `apps/app/src/data` reste
  `Mock`, pas `Termine`.
- Un endpoint sans ecran reel reste `Backend termine, frontend restant`.
- Les nombres de tests sont un instantane date, jamais une promesse permanente.
- Les details de contrat appartiennent au document API, pas a la roadmap.

## Documents retires lors de l'audit du 21 aout 2026

Les groupes suivants ont ete retires plutot qu'archives, car Git conserve deja
leur historique et leur presence active entretenait des instructions fausses:

- `analyse/**`: analyse front-only anterieure aux APIs F1-F7;
- `docs/audit/2026-08-11-*` et `2026-08-15-*`: instantanes remplaces par
  l'audit courant;
- `docs/etude-prototype/**`: etude d'un ancien prototype Next/Prisma qui ne
  correspond plus au monorepo AdonisJS/TanStack;
- `docs/ui-implementation/**`: brief de construction avec mocks, remplace par
  l'architecture FSD et la matrice;
- anciens plans backend `00`, `01`, `02`, `03`, `05`, `07`, `08`: doublons ou
  instructions de reprise perimees; seuls les contrats API et codes d'erreur
  restent actifs;
- `docs/work-plan/04-roadmap-synchronisee.md` et
  `docs/work-plan/06-guide-frontend-step-by-step.md`: lots F1-F7 executes,
  remplaces par la roadmap restante.
