# Bootstrap local

## Prerequis

- Node.js compatible avec le monorepo
- pnpm 10.32.1
- Docker avec Compose

## Installation

```bash
pnpm install
cp apps/api/.env.example apps/api/.env
pnpm db:up
pnpm db:test:prepare
pnpm db:migrate
pnpm --filter @schoolar/api exec node ace permissions:seed
```

PostgreSQL ecoute sur `localhost:5433` pour eviter le conflit avec un PostgreSQL local sur `5432`.

Le conteneur cree deux bases locales:

- `schoolar_dev` pour le developpement;
- `schoolar_test` pour les tests automatises.

La commande `db:test:prepare` est idempotente. Elle cree `schoolar_test` si necessaire, y compris lorsque le volume Docker existait deja:

```bash
pnpm db:test:prepare
```

## Verification

```bash
pnpm lint
pnpm typecheck
pnpm --filter @schoolar/api build
pnpm --filter @schoolar/app build
pnpm test
```

L'etat courant et les risques connus sont suivis dans
[`docs/status/01-audit-etat-actuel.md`](./status/01-audit-etat-actuel.md).

`pnpm test` echoue si aucune suite backend ou frontend n'est presente.

## Base de developpement

```bash
pnpm db:status
pnpm db:logs
pnpm db:down
```

Pour repartir d'un volume vide, supprimer le volume Docker `schoolar-postgres-data`, puis relancer `pnpm db:up` et `pnpm db:migrate`.
