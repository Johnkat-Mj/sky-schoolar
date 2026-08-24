# Fichiers generes et ignores

## A versionner

- `apps/app/src/routeTree.gen.ts`: arbre TanStack Router genere, necessaire au build.
- `apps/api/.adonisjs/client/**`: registre Tuyau expose par `@schoolar/api/registry`.
- `apps/api/.adonisjs/server/**`: index Adonis generes utilises par l'application.
- `pnpm-lock.yaml`: lockfile du monorepo.

## A ignorer

- sorties de build: `build/`, `dist/`, `dist-ssr/`, `.output/`;
- caches: `.turbo/`, `.tanstack/`, `.cache/`;
- artefacts de tests: `coverage/`, `tmp/`;
- dependances: `node_modules/`;
- secrets locaux: `.env`, `.env.*` sauf `.env.example` et `.env.test`;
- `apps/api/database/schema.ts`: classes de schema Lucid regenerees a chaque
  `node ace migration:run`.

## Cas particulier: `apps/api/database/schema.ts`

Ce fichier est genere a partir de la base **reellement connectee**, pas a partir
des fichiers de migration. Son contenu depend donc de la derniere base migree
(`schoolar_dev` ou `schoolar_test`), ce qui produit des diffs parasites et fige
un etat d'environnement dans le depot. Aucun module ne l'importe aujourd'hui.

Il est donc ignore. Si un module venait a l'importer, il faudrait d'abord rendre
sa generation deterministe avant de le versionner.

## Regenerer

```bash
# index Adonis (a versionner) et verification de compilation
pnpm --filter @schoolar/api build

# registre Tuyau (a versionner): demarrer le serveur HMR, attendre le log
# "tuyau: created api client registry", puis arreter le serveur
pnpm --filter @schoolar/api dev

# classes de schema Lucid (ignorees)
cd apps/api && NODE_ENV=test node ace migration:run
```

Dans la configuration actuelle, le build API seul ne relance pas le hook HMR
de Tuyau. Apres toute modification de route nommee ou de payload infere,
regenerer le registre par le serveur de developpement, verifier son diff, puis
executer le build API.
