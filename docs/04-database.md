# 4. Conception de la base de données

J'utilise PostgreSQL 17. Les scripts sont [db/schema.sql](../db/schema.sql) (création),
[db/seed.sql](../db/seed.sql) (données de test inventées) et [db/test.sql](../db/test.sql)
(vérification des règles tenues par la base).

## Modèle conceptuel (MCD, Merise)

| Association | Entité A | Card. A | Card. B | Entité B |
|---|---|---|---|---|
| BELONGS_TO | USER | 0,n | 0,n | TEAM |
| HAS | TEAM | 0,n | 1,1 | CHANNEL |
| HOLDS | CHANNEL | 0,n | 1,1 | MEETING |
| CREATES | USER | 0,n | 1,1 | MEETING |
| RECORDED_BY | MEETING | 0,n | 1,1 | BOT_SESSION |
| REQUESTS | USER | 0,n | 1,1 | BOT_SESSION |
| PRODUCES | BOT_SESSION | 0,1 | 1,1 | TRANSCRIPT |

Les entités et leurs propriétés :

- USER : e-mail, nom affiché, hash du mot de passe, rôle, actif, date de création
- TEAM : nom, active, date de création
- CHANNEL : nom, date de création
- MEETING : titre, date de début, date de fin, date de création
- BOT_SESSION : statut, raison de l'échec, date de demande, date de début, date de fin
- TRANSCRIPT : contenu, résumé, langue, date de création

## Modèle logique (MLD)

J'écris une ligne par table de la base physique.

- app_user (**id**, email, display_name, password_hash, role, active, created_at)
- team (**id**, name, active, created_at)
- channel (**id**, #team_id, name, created_at)
- team_member (**#team_id, #user_id**)
- meeting (**id**, #channel_id, title, starts_at, ends_at, #created_by, created_at)
- bot_session (**id**, #meeting_id, #requested_by, status, failure_reason, requested_at, started_at, ended_at)
- transcript (**id**, #bot_session_id, content, summary, language, created_at, search)

**Gras** = clé primaire, # = clé étrangère. L'association 0,n - 0,n BELONGS_TO devient la
table `team_member`.

## Modèle physique

```mermaid
erDiagram
  app_user ||--o{ team_member : "belongs to"
  team ||--o{ team_member : has
  team ||--o{ channel : has
  channel ||--o{ meeting : holds
  app_user ||--o{ meeting : creates
  meeting ||--o{ bot_session : "recorded by"
  app_user ||--o{ bot_session : requests
  bot_session ||--o| transcript : produces

  app_user {
    bigint id PK
    text email UK "lower(email) unique"
    text display_name
    text password_hash "Argon2id"
    user_role role "admin | trainer"
    boolean active
    timestamptz created_at
  }
  team {
    bigint id PK
    text name UK
    boolean active
    timestamptz created_at
  }
  channel {
    bigint id PK
    bigint team_id FK
    text name "unique per team"
    timestamptz created_at
  }
  team_member {
    bigint team_id PK,FK
    bigint user_id PK,FK
  }
  meeting {
    bigint id PK
    bigint channel_id FK
    text title
    timestamptz starts_at
    timestamptz ends_at "> starts_at"
    bigint created_by FK
    timestamptz created_at
  }
  bot_session {
    bigint id PK
    bigint meeting_id FK
    bigint requested_by FK
    session_status status "planned | running | done | failed"
    text failure_reason "only when failed"
    timestamptz requested_at
    timestamptz started_at
    timestamptz ended_at
  }
  transcript {
    bigint id PK
    bigint bot_session_id FK,UK
    text content
    text summary
    text language
    timestamptz created_at
    tsvector search "generated, GIN index"
  }
```

## Règles tenues par la base de données

| Règle | Comment |
|---|---|
| R1 la réunion finit après son début | `CHECK (ends_at > starts_at)` |
| R3 une session active par réunion | index unique partiel `bot_session_one_active_per_meeting` |
| R4 une session en cours sur le serveur | index unique partiel `bot_session_one_running` sur `(true)` |
| R6 un texte par session | `UNIQUE (bot_session_id)` |
| R10 e-mail unique, majuscules ou non | index unique sur `lower(email)` |
| Une session échouée a une raison | `CHECK ((status = 'failed') = (failure_reason IS NOT NULL))` |
| F10 recherche dans les textes | colonne `tsvector` générée, dictionnaire français, index GIN |
| R9 conservation | index sur `transcript.created_at` pour la suppression quotidienne |

R2, R5 et R7 dépendent de l'heure actuelle ou de l'utilisateur connecté.
Elles sont donc dans la couche métier (services), avec des tests unitaires.

## Preuve

J'ai lancé les scripts sur `postgres:17-alpine`. Le schéma et les données se chargent sans erreur
(4 utilisateurs, 5 réunions, 4 sessions, 2 textes). `db/test.sql` affiche `R10 ok`, `R1 ok`, `R3 ok`,
`R4 ok`, `failure reason ok`. La recherche de « examens » trouve « Réunion pédagogique ».
