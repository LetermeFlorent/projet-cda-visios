# 5. Architecture technique

Cette partie explique comment l'application est construite : technologies, couches, dossiers, sécurité, tests, déploiement.
Les technologies suivent les modules déjà faits en formation : React (front), Node.js avec Express (back),
plus PostgreSQL (voir la partie 4).

## Choix techniques

Je garde un outil seulement quand écrire la même chose à la main serait plus long et plus dur à expliquer.

| Partie | Choix | Pourquoi |
|---|---|---|
| Front-end | React 19 + Vite, sans routeur (la page affichée est une variable d'état) | Vu en cours ; un concept en moins |
| Back-end | Node.js + Express 5, CommonJS `require` | Vu en cours, même langage que le front |
| Base de données | PostgreSQL 17, pilote `pg` (sans ORM) | SQL avec paramètres ; règles R1, R3, R4, R6, R10 tenues par la base |
| Validation | Petites fonctions dans `api/src/validation.js` | De simples lignes `if`, rien de plus à apprendre |
| Mots de passe | `argon2` (Argon2id) | Contrainte de la partie 2 |
| Connexion | `express-session`, session gardée dans la mémoire du serveur, cookie `HttpOnly` + `SameSite=Strict`, 8 h | Le serveur se souvient de qui est connecté ; l'utilisateur est relu à chaque requête, donc un compte désactivé (R8) est refusé tout de suite |
| En-têtes de sécurité | `helmet` | Une ligne pour les protections HTTP habituelles |
| Limite de connexion | `express-rate-limit`, 5 essais par minute par IP | OWASP A07 |
| Tâche quotidienne | `setInterval` une fois par jour dans le processus de l'API | Intégré à Node |
| Tests | `node --test` (intégré à Node) sur les règles métier, `db/test.sql` sur la base | Pas d'outil de test en plus |
| Déploiement | Docker Compose pour la base ; Express sert le site React compilé | Un serveur, un port |

## Couches (back-end)

Une requête suit toujours le même chemin, et aucune couche ne saute la suivante.

```mermaid
flowchart LR
  F[Site React] -->|JSON| R[Routes]
  B[Faux bot] -->|jeton du bot| R
  R --> S[Services : règles métier]
  S --> D[Repositories : SQL]
  D --> P[(PostgreSQL)]
```

| Couche | Fait | Ne fait jamais |
|---|---|---|
| Routes | URL, vérification de la connexion et du rôle, validation des saisies, statut HTTP | Règles métier, SQL |
| Services | Règles métier R1 à R10, transactions | Connaître les requêtes HTTP |
| Repositories | SQL avec paramètres seulement | Règles métier |

Les règles qui dépendent de l'heure ou de l'utilisateur (R1, R2, R5, droits de modification) sont des fonctions pures
dans `api/src/rules.js`. Je peux donc les tester sans base de données. Les services lancent une `HttpError`
avec un code de statut. Un middleware d'erreur la transforme en réponse JSON. Toute autre erreur donne 500,
sans détail envoyé au client.

La visibilité par équipe (R7) est faite en SQL (`api/src/repositories/visibility.js`). Chaque requête sur les réunions
garde seulement les équipes de l'utilisateur. Une réunion hors de ses équipes est donc « introuvable » (404), et jamais divulguée.

## Dossiers

```text
api/
  src/
    server.js          lance Express, branche les routes
    db.js              connexions à la base, query(), transaction()
    session.js         mémoire des connexions, requireLogin, requireAdmin, requireBotToken
    errors.js          HttpError et gestion des erreurs
    validation.js      contrôle des données reçues
    rules.js           règles métier sans base de données
    routes/            un fichier par ressource
    services/          règles métier, un fichier par ressource
    repositories/      requêtes SQL, un fichier par groupe de tables
    jobs/cleanup.js    suppression chaque jour des vieux textes (R9)
  scripts/
    seed-passwords.js  donne un mot de passe aux comptes de test
    fake-bot.js        joue le rôle du bot Teams
  test/                fichiers de tests node --test
web/
  src/
    main.jsx, App.jsx  démarrage, menu, utilisateur connecté
    api.js             une fonction fetch commune
    pages/             un fichier par page
db/                    schema.sql, seed.sql, test.sql
docker-compose.yml     base de données
```

## Routes de l'API

| Méthode et chemin | Rôle | Fonctionnalité |
|---|---|---|
| `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` | tous | F1 |
| `GET/POST /api/users`, `PATCH /api/users/:id` | admin | F2 |
| `GET/POST /api/teams`, `PATCH/DELETE /api/teams/:id` | admin (GET : tous, ses équipes) | F3 |
| `GET/POST /api/teams/:id/channels`, `DELETE /api/teams/:id/channels/:channelId` | admin | F3 |
| `GET/POST /api/teams/:id/members`, `DELETE /api/teams/:id/members/:userId` | admin | F4 |
| `GET /api/meetings?team=&channel=&from=&to=&page=` | tous | F5 |
| `POST /api/meetings`, `GET/PUT/DELETE /api/meetings/:id` | admin, formateur de l'équipe | F6 |
| `POST /api/meetings/:id/bot-sessions` | admin, formateur de l'équipe | F7 |
| `GET /api/meetings/:id/bot-sessions` | tous (ses équipes) | F8 |
| `GET /api/meetings/:id/transcript` | tous (ses équipes) | F9 |
| `GET /api/search?q=&page=` | tous (ses équipes) | F10 |
| `GET /api/stats?year=` | admin | F11 |
| `GET /api/bot/sessions/due`, `POST /api/bot/sessions/:id/start`, `POST /api/bot/sessions/:id/transcript` | jeton du bot | F8, F9 |

Les listes sont paginées (20 par page, contrainte d'écoconception).

## Le bot

Le vrai bot Teams est hors du périmètre. Le script `api/scripts/fake-bot.js` joue son rôle.
Il demande à l'API les sessions prévues dont la réunion a commencé, démarre chacune, puis envoie un texte d'exemple.
Il utilise son propre jeton secret (`BOT_TOKEN`), comparé en temps constant, jamais un cookie d'utilisateur.

## Sécurité (revue OWASP Top 10)

| Risque | Réponse |
|---|---|
| A01 Broken access control | `requireLogin` et `requireAdmin` sur les routes ; filtre par équipe en SQL (R7) |
| A02 Cryptographic failures | Argon2id ; secret de session dans `.env` ; HTTPS en production |
| A03 Injection | Paramètres `pg` seulement ; chaque saisie vérifiée ; React échappe l'affichage |
| A04 Insecure design | Règles R3, R4 tenues par des index uniques dans la base |
| A05 Security misconfiguration | En-têtes `helmet`, aucune pile d'erreur envoyée au client |
| A07 Authentication failures | 5 essais de connexion par minute ; même message pour un mauvais e-mail, un mauvais mot de passe ou un compte désactivé |
| A08 Integrity failures | `npm ci` avec les fichiers de verrouillage |
| CSRF | Cookie `SameSite=Strict`, API en JSON seulement |

## Tests

| Niveau | Outil | Quoi |
|---|---|---|
| Unitaire | `node --test` | `rules.js` (R1, R2, R5, droits de modification, pages) et `validation.js` |
| Base de données | `db/test.sql` | Contraintes et index uniques (R1, R3, R4, R10) |
| Manuel | curl et le navigateur | Chaque route avec des comptes admin et formateur |

## Lancer le projet

```bash
cp .env.example .env          # puis y mettre ses propres secrets
docker compose up -d db       # base de données, créée avec db/schema.sql et db/seed.sql
cd web && npm install && npm run build && cd ..
cd api && npm install && npm run seed && npm start
```

Ensuite, j'ouvre http://localhost:3000. Les comptes de test sont `admin@example.test` et `trainer1@example.test`.
Le mot de passe est `SEED_PASSWORD` du fichier `.env`. Dans `api/`, `npm run bot` lance le faux bot
et `npm test` lance les tests.
