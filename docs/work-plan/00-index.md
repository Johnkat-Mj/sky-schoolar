# Plan de travail Sky Schoolar

Date de mise a jour: 21 aout 2026  
Statut: references d'architecture durables; lots F1-F7 termines

## Objectif

Ce dossier conserve les decisions et architectures encore applicables. L'etat
du produit et l'ordre d'execution actif sont documentes dans
[`docs/status`](../status/01-audit-etat-actuel.md).

Documents:

1. [Decisions d'architecture](./01-decisions-architecture.md)
2. [Architecture frontend](./02-architecture-frontend.md)
3. [Architecture backend API](./03-architecture-backend.md)
4. [Onboarding d'une nouvelle ecole](./05-onboarding-ecole.md)
5. [Roadmap restante active](../status/03-roadmap-restante.md)

## Decision centrale

- Frontend: FSD pragmatique adapte a TanStack Start.
- Backend: monolithe modulaire par domaines avec services applicatifs.
- Livraison: tranches verticales completes, API et frontend dans le meme lot.
- Tenancy: l'ecole active est une frontiere de securite obligatoire.
- Donnees: PostgreSQL et l'API sont la source de verite; TanStack Query porte l'etat serveur.
- Onboarding: parcours persistant et reprenable entre creation de l'ecole et premier usage.

## Regle de travail

Une fonctionnalite n'est terminee que lorsque la chaine suivante est complete:

```text
migration -> modele -> regle metier -> permission -> endpoint -> contrat Tuyau
          -> query/mutation frontend -> interface -> tests -> traduction
```

Les anciennes donnees mockees peuvent rester dans les modules non migres. Elles doivent disparaitre tranche par tranche, et non par une reecriture globale du frontend.
