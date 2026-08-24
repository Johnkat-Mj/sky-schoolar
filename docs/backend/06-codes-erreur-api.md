# Codes d'erreur API

Statut: en place depuis le 15 aout 2026

Les codes d'erreur font partie du contrat public de l'API. Le front peut brancher
dessus, donc un code ne doit jamais etre renomme ni change de sens. Ajouter un
code est sans risque, en modifier un est un changement cassant.

Source de verite: `apps/api/app/core/exceptions/error_codes.ts`.

## Enveloppe

Toute erreur metier ou framework interceptee sort avec la meme forme:

```json
{
  "code": "TENANCY_SCHOOL_REQUIRED",
  "message": "An active school is required for this request.",
  "details": { "header": "x-school-id" },
  "requestId": "a-request-id"
}
```

- `code`: valeur stable du catalogue ci-dessous;
- `message`: texte lisible, jamais un secret ni une preuve d'existence;
- `details`: contexte structure, peut etre vide;
- `requestId`: identique au header `x-request-id` de la reponse.

## Catalogue

| Code                                | HTTP | Quand                                                          |
| ----------------------------------- | ---- | -------------------------------------------------------------- |
| `AUTH_REQUIRED`                     | 401  | Route protegee appelee sans session valide                     |
| `AUTH_INVALID_CREDENTIALS`          | 401  | Email ou mot de passe incorrect                                |
| `AUTH_ALREADY_AUTHENTICATED`        | 403  | `login`/`register` appele avec une session active              |
| `AUTH_CSRF_INVALID`                 | 403  | Token CSRF absent ou invalide                                  |
| `TENANCY_SCHOOL_REQUIRED`           | 400  | Header `x-school-id` absent                                    |
| `TENANCY_MEMBERSHIP_NOT_FOUND`      | 403  | Pas de membership actif sur cette ecole                        |
| `RBAC_PERMISSION_MISSING`           | 403  | Permission manquante sur l'ecole active                        |
| `RBAC_MEMBERSHIP_NOT_FOUND`         | 404  | Membership inexistant dans l'ecole active                      |
| `RBAC_MEMBERSHIP_ALREADY_EXISTS`    | 409  | Utilisateur deja membre de l'ecole                             |
| `RBAC_INVITATION_NOT_FOUND`         | 404  | Invitation absente ou token invalide                           |
| `RBAC_INVITATION_EXPIRED`           | 410  | Invitation expiree                                             |
| `RBAC_INVITATION_REVOKED`           | 410  | Invitation revoquee                                            |
| `RBAC_INVITATION_ALREADY_USED`      | 409  | Invitation deja acceptee                                       |
| `RBAC_ROLE_NOT_FOUND`               | 404  | Role inexistant dans l'ecole active                            |
| `RBAC_ROLE_KEY_TAKEN`               | 409  | Cle de role deja utilisee dans l'ecole                         |
| `RBAC_PERMISSION_NOT_FOUND`         | 404  | Permission inconnue dans un payload RBAC                       |
| `RBAC_LAST_OWNER_FORBIDDEN`         | 422  | Mutation qui retirerait le dernier owner actif                 |
| `RBAC_SYSTEM_ROLE_DELETE_FORBIDDEN` | 422  | Suppression d'un role systeme                                  |
| `RBAC_SCHOOL_SLUG_TAKEN`            | 409  | Slug d'ecole deja pris                                         |
| `AUTH_RATE_LIMITED`                 | 429  | Trop de tentatives sur `login`/`register`/`invitations/accept` |
| `VALIDATION_FAILED`                 | 422  | Payload refuse par VineJS                                      |
| `RESOURCE_NOT_FOUND`                | 404  | Ressource absente, sans code plus precis                       |

Ce tableau ne liste que le socle identity/RBAC/CSRF/rate-limiting. Chaque lot
suivant documente ses propres codes dans la section correspondante de
[docs/backend/04-contrats-api.md](./04-contrats-api.md) (academics, staff,
students/guardians/enrollments, facturation, caisse/paiements, settings,
onboarding). Le catalogue complet et a jour reste
`apps/api/app/core/exceptions/error_codes.ts`.

## Regles

### Le code est verifie a la compilation

`ApiException` n'accepte que des codes du catalogue. Le statut vient du
catalogue, donc un meme code repond toujours avec le meme statut:

```ts
throw new ApiException('The requested role does not exist in this school.', {
  code: 'RBAC_ROLE_NOT_FOUND',
  details: { roleId },
})
```

### Une ressource d'un autre tenant repond "absente"

Une ressource qui appartient a une autre ecole ne doit jamais repondre 403: cela
confirmerait son existence. Les lectures sont filtrees par `schoolId` d'abord, ce
qui produit naturellement un `*_NOT_FOUND`.

### Les erreurs d'authentification ne permettent pas d'enumerer les comptes

Un email inconnu et un mauvais mot de passe renvoient exactement le meme code, le
meme statut et le meme message. Verifie par
`tests/functional/auth_session.spec.ts`.

### Les erreurs framework sont traduites

Le handler traduit les exceptions des packages pour ne pas exposer leurs
identifiants internes:

| Exception               | Code publie                |
| ----------------------- | -------------------------- |
| `E_VALIDATION_ERROR`    | `VALIDATION_FAILED`        |
| `E_UNAUTHORIZED_ACCESS` | `AUTH_REQUIRED`            |
| `E_INVALID_CREDENTIALS` | `AUTH_INVALID_CREDENTIALS` |
| `E_BAD_CSRF_TOKEN`      | `AUTH_CSRF_INVALID`        |
| `E_ROW_NOT_FOUND`       | `RESOURCE_NOT_FOUND`       |
| `E_TOO_MANY_REQUESTS`   | `AUTH_RATE_LIMITED`        |

Pour `VALIDATION_FAILED`, `details.errors` contient les erreurs par champ
remontees par VineJS.

## CSRF

L'authentification repose sur un cookie de session, envoye automatiquement par le
navigateur. Les verbes qui modifient l'etat ont donc besoin d'un token que
l'origine attaquante ne peut pas lire.

Configuration actuelle (`apps/api/config/shield.ts`):

- `enableXsrfCookie: true`: le cookie lisible `XSRF-TOKEN` est **toujours** emis;
- `enabled`: pilote par `CSRF_ENABLED`, **false par defaut**;
- verbes couverts: `POST`, `PUT`, `PATCH`, `DELETE`;
- `exceptRoutes`: vide.

Le flag reste a false tant que le front ne renvoie pas le token: l'activer avant
rejetterait toutes les mutations avec `AUTH_CSRF_INVALID`.

Contrat d'echanges XSRF:

- le backend emet `XSRF-TOKEN` des que Shield est charge;
- le client SPA doit lire ce cookie lisible et le renvoyer en `X-XSRF-TOKEN` sur
  toute mutation;
- quand `CSRF_ENABLED=true`, une mutation sans le header repond
  `AUTH_CSRF_INVALID`;
- les requetes de lecture ne sont pas bloquees.

### Sequence d'activation

1. Cote front, lire le cookie `XSRF-TOKEN` et le renvoyer dans le header
   `X-XSRF-TOKEN` sur toute mutation. Le client Tuyau doit deja envoyer les
   cookies (`credentials: 'include'`).
2. Verifier le cablage backend:
   ```bash
   cd apps/api && CSRF_ENABLED=true node ace test functional --files=csrf
   ```
3. Passer `CSRF_ENABLED=true` dans les environnements.

`tests/functional/csrf.spec.ts` couvre l'emission du cookie, le rejet d'une
mutation sans token et le fait que les verbes surs restent libres. Ces tests se
sautent tout seuls quand `CSRF_ENABLED` n'est pas a `true`, car Shield lit sa
configuration une seule fois au boot.

## Rate limiting

`login`, `register` et `invitations/accept` (les trois routes accessibles sans
session) partagent une seule limite: 5 tentatives par minute par adresse IP,
puis un blocage de 5 minutes (`apps/api/start/limiter.ts`). Un attaquant qui
alterne entre les trois routes depuis la meme IP ne gagne donc pas de
tentatives supplementaires en changeant de route.

Pilote par `RATE_LIMIT_ENABLED`, **false par defaut**, meme raisonnement que
`CSRF_ENABLED`: le reste de la suite de tests appelle `/login` des dizaines de
fois et serait bloque si la limite etait active par defaut.

Stockage: `memory` (`apps/api/config/limiter.ts`), en memoire du process. Ne
partage pas les compteurs entre plusieurs instances de l'API: passer a un
store `database` ou `redis` avant tout deploiement multi-instance.

### Sequence d'activation

1. Verifier le cablage backend:
   ```bash
   cd apps/api && RATE_LIMIT_ENABLED=true node ace test functional --files=rate_limit
   ```
2. Passer `RATE_LIMIT_ENABLED=true` dans les environnements.

`tests/functional/rate_limit.spec.ts` couvre le blocage apres 5 tentatives, le
detail `retryAfterSeconds` renvoye au client, le partage de la limite entre
les trois routes, et l'absence d'effet sur les routes authentifiees. Contrairement
au flag CSRF, celui-ci est relu a chaque requete (pas seulement au boot): voir
le commentaire dans `start/limiter.ts`. Ces tests se sautent tout seuls quand
`RATE_LIMIT_ENABLED` n'est pas a `true`.

Le handler d'erreur publie `AUTH_RATE_LIMITED` avec le `requestId` courant et
`details.retryAfterSeconds` pour permettre au client de presenter un message
stable sans inferrer la politique interne.
