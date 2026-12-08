# 5. Architecture technique

Cette partie explique comment l'application est construite : technologies, couches, dossiers, sécurité, tests, déploiement.
Les technologies suivent les modules déjà faits en formation : React (front), Node.js avec Express (back),
plus PostgreSQL (voir la partie 4).

## Choix techniques

| Partie | Choix | Pourquoi |
|---|---|---|
| Front-end | React 19 + Vite, React Router | Vu en cours, application d'une seule page, compilation rapide |
| Back-end | Node.js 24 LTS + Express 5 | Vu en cours, même langage que le front |
| Langage | JavaScript (modules ES), JSDoc sur les fonctions publiques | Un seul langage des deux côtés |
| Base de données | PostgreSQL 17, pilote `pg` (sans ORM) | SQL avec paramètres, règles R3 et R4 tenues par des index uniques |
| Validation | Schémas `zod` sur chaque corps de requête et chaque paramètre | Un schéma par route, saisie refusée -> 400 |
| Mots de passe | `argon2` (Argon2id) | Contrainte de la partie 2 |
| Connexion | JWT signé dans un cookie `HttpOnly`, `Secure`, `SameSite=Strict`, 8 h | Pas de table de sessions ; l'utilisateur est relu à chaque requête, donc un compte désactivé (R8) est refusé tout de suite |
| Tâche quotidienne | `node-cron` dans le processus de l'API | Nettoyage de conservation F12 / R9 |
| Tests | Vitest (unitaires), Supertest (API), Playwright (de bout en bout) | Même outil pour le front et le back |
| Qualité | ESLint + Prettier | Lancés par la CI |
| CI | GitHub Actions : style, tests, compilation à chaque push | Contrainte de la partie 2 |
| Déploiement | Docker Compose : `db`, `api`, `web` (Nginx sert le site React compilé et renvoie `/api`) | Une seule commande pour lancer |

## Couches (back-end)

```mermaid
flowchart LR
  F[Site React] -->|HTTPS JSON| R[Routes + middlewares]
  B[Bot simulé] -->|jeton du bot| R
  R --> C[Controllers]
  C --> S[Services : règles métier]
  S --> D[Repositories : SQL]
  D --> P[(PostgreSQL)]
```

| Couche | Fait | Ne fait jamais |
|---|---|---|
| Routes et middlewares | URL, vérification de la connexion et du rôle, validation `zod`, erreur vers code HTTP | Règles métier, SQL |
| Controllers | Lire la requête, appeler un service, envoyer la réponse | SQL |
| Services | Règles métier R1 à R10, transactions | Connaître HTTP |
| Repositories | SQL avec paramètres seulement, un par groupe de tables | Règles métier |

Les services lancent `NotFoundError`, `ForbiddenError`, `ConflictError` ou `ValidationError`.
Un middleware d'erreur les transforme en 404, 403, 409, 400. Toute autre erreur donne 500, sans détail
envoyé au client. Le détail complet va dans le journal du serveur.

La visibilité par équipe (R7) est faite en SQL. Chaque requête d'un formateur fait une jointure sur `team_member`
avec son id. Une réunion hors de ses équipes est donc « introuvable » (404), et jamais divulguée.

## Dossiers

```text
api/
  src/
    app.js            application Express, middlewares
    server.js         démarrage, tâche planifiée
    config.js         variables d'environnement, vérifiées au démarrage
    db.js             connexions pg
    middlewares/      auth, requireRole, validate, errorHandler
    routes/           un fichier par ressource
    controllers/
    services/
    repositories/
    schemas/          schémas zod
  test/
web/
  src/
    api/              fonction fetch commune
    pages/
    components/
    auth/             utilisateur connecté, routes protégées
  e2e/                Playwright
db/                   schema.sql, seed.sql, test.sql
docker-compose.yml
.github/workflows/ci.yml
```

## Routes de l'API

| Méthode et chemin | Rôle | Fonctionnalité |
|---|---|---|
| `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` | tous | F1 |
| `GET/POST /api/users`, `PATCH /api/users/:id` | admin | F2 |
| `GET/POST /api/teams`, `PATCH/DELETE /api/teams/:id` | admin (GET : tous, ses équipes) | F3 |
| `GET/POST /api/teams/:id/channels`, `DELETE /api/channels/:id` | admin | F3 |
| `POST /api/teams/:id/members`, `DELETE /api/teams/:id/members/:userId` | admin | F4 |
| `GET /api/meetings?team=&channel=&from=&to=&page=` | tous | F5 |
| `POST /api/meetings`, `PATCH/DELETE /api/meetings/:id` | admin, formateur de l'équipe | F6 |
| `POST /api/meetings/:id/bot-sessions` | admin, formateur de l'équipe | F7 |
| `GET /api/meetings/:id/bot-sessions` | tous (ses équipes) | F8 |
| `GET /api/meetings/:id/transcript` | tous (ses équipes) | F9 |
| `GET /api/search?q=&page=` | tous (ses équipes) | F10 |
| `GET /api/stats?year=` | admin | F11 |
| `POST /api/bot/sessions/:id/start`, `POST /api/bot/sessions/:id/transcript` | jeton du bot | F8, F9 |

Les listes sont paginées (20 par page, contrainte d'écoconception).

## Le bot

Le vrai bot Teams est hors du périmètre. Un petit script `api/scripts/fake-bot.js` joue son rôle.
Il lit les sessions prévues qui doivent commencer, appelle `start`, attend, puis envoie un texte d'exemple.
Il utilise son propre jeton secret (`BOT_TOKEN`), comparé en temps constant, jamais un cookie d'utilisateur.

## Sécurité (revue OWASP Top 10)

| Risque | Réponse |
|---|---|
| A01 Broken access control | Middleware de rôle sur chaque route ; filtre par équipe en SQL (R7) ; tests 403/404 pour chaque rôle |
| A02 Cryptographic failures | Argon2id ; HTTPS seulement ; secret JWT dans l'environnement, 32 octets minimum, vérifié au démarrage |
| A03 Injection | Paramètres `pg` seulement ; `zod` sur chaque saisie ; React échappe l'affichage |
| A04 Insecure design | Règles R3, R4 dans la base, pas seulement dans le code |
| A05 Security misconfiguration | En-têtes `helmet`, CORS fermé (même origine grâce à Nginx), aucune pile d'erreur envoyée |
| A07 Authentication failures | Limite de connexion (`express-rate-limit`, 5 essais par minute par IP) ; même message pour un mauvais e-mail ou mot de passe |
| A08 Integrity failures | `npm ci` avec le fichier de verrouillage ; `npm audit` dans la CI |
| A09 Logging failures | Échecs de connexion et 403 notés avec l'id de l'utilisateur et l'IP, jamais les mots de passe ni les textes |
| CSRF | Cookie `SameSite=Strict`, API en JSON seulement |

## Tests

| Niveau | Outil | Quoi |
|---|---|---|
| Unitaire | Vitest | Services avec de faux repositories : R1 à R10 |
| Intégration | Vitest + Supertest + PostgreSQL de test | Chaque route, chaque rôle, codes d'erreur |
| Base de données | `db/test.sql` | Contraintes et index |
| De bout en bout | Playwright | Connexion, envoi du bot, lecture du texte, recherche |
| Accessibilité | Playwright + `@axe-core/playwright` | Aucune erreur WCAG 2.1 AA sur les pages principales |

## Déploiement

```mermaid
flowchart LR
  U[Navigateur] -->|HTTPS 443| N[web : Nginx + site React compilé]
  N -->|/api| A[api : Node.js]
  A --> P[(db : PostgreSQL, volume)]
```

`docker compose up -d` lance tout. Les secrets (`DATABASE_URL`, `JWT_SECRET`, `BOT_TOKEN`, `RETENTION_DAYS`)
viennent d'un fichier `.env` jamais commité ; `.env.example` en donne la liste.
