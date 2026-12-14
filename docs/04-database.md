# 4. Conception de la base de données

J'utilise PostgreSQL 17. Les scripts sont [db/schema.sql](../db/schema.sql) (création),
[db/seed.sql](../db/seed.sql) (données de test inventées) et [db/test.sql](../db/test.sql)
(vérification des règles tenues par la base).

## Modèle conceptuel (MCD, Merise)

| Association | Entité A | Card. A | Card. B | Entité B |
|---|---|---|---|---|
| ORGANISES | USER | 0,n | 1,1 | MEETING |
| IS_INVITED | USER | 0,n | 0,n | MEETING |
| IS_BLACKLISTED | USER | 0,1 | 1,1 | BLOCKED_ORGANIZER |
| RECORDED_BY | MEETING | 0,n | 1,1 | BOT_SESSION |
| REQUESTS | USER | 0,n | 1,1 | BOT_SESSION |
| PRODUCES | BOT_SESSION | 0,1 | 1,1 | TRANSCRIPT |
| HIDES | USER | 0,n | 0,n | TRANSCRIPT |

Les entités et leurs propriétés :

- USER : e-mail, nom affiché, hash du mot de passe, rôle, date de création
- MEETING : titre, date de début, date de fin, date de création
- BLOCKED_ORGANIZER : ajouté par, date d'ajout
- BOT_SESSION : veut le texte, veut le résumé, statut, raison de l'échec, date de demande, date de début, date de fin
- TRANSCRIPT (un fichier) : contenu, résumé, langue, date de création

## Modèle logique (MLD)

J'écris une ligne par table de la base physique.

- app_user (**id**, email, display_name, password_hash, role, created_at)
- meeting (**id**, title, starts_at, ends_at, #organizer_id, created_at)
- meeting_guest (**#meeting_id, #user_id**)
- blocked_organizer (**#user_id**, #added_by, added_at)
- bot_session (**id**, #meeting_id, #requested_by, want_transcript, want_summary, status, failure_reason, requested_at, started_at, ended_at)
- transcript (**id**, #bot_session_id, content, summary, language, created_at)
- hidden_file (**#user_id, #transcript_id**, hidden_at)

**Gras** = clé primaire, # = clé étrangère. Les deux associations 0,n - 0,n deviennent les tables
`meeting_guest` et `hidden_file`.

## Modèle physique

```mermaid
erDiagram
  app_user ||--o{ meeting : organises
  app_user ||--o{ meeting_guest : "is invited"
  meeting ||--o{ meeting_guest : has
  app_user ||--o| blocked_organizer : "is blacklisted"
  meeting ||--o{ bot_session : "recorded by"
  app_user ||--o{ bot_session : requests
  bot_session ||--o| transcript : produces
  app_user ||--o{ hidden_file : hides
  transcript ||--o{ hidden_file : "hidden by"

  app_user {
    bigint id PK
    text email UK "lower(email) unique"
    text display_name
    text password_hash "Argon2id"
    user_role role "admin | user | blocked"
    timestamptz created_at
  }
  meeting {
    bigint id PK
    text title
    timestamptz starts_at
    timestamptz ends_at "> starts_at"
    bigint organizer_id FK
    timestamptz created_at
  }
  meeting_guest {
    bigint meeting_id PK,FK
    bigint user_id PK,FK
  }
  blocked_organizer {
    bigint user_id PK,FK
    bigint added_by FK
    timestamptz added_at
  }
  bot_session {
    bigint id PK
    bigint meeting_id FK
    bigint requested_by FK
    boolean want_transcript
    boolean want_summary "at least one true"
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
    text summary "content or summary not null"
    text language
    timestamptz created_at
  }
  hidden_file {
    bigint user_id PK,FK
    bigint transcript_id PK,FK
    timestamptz hidden_at
  }
```

## Règles tenues par la base de données

| Règle | Comment |
|---|---|
| R1 la réunion finit après son début | `CHECK (ends_at > starts_at)` |
| R3 une session active par réunion | index unique partiel `bot_session_one_active_per_meeting` |
| R4 une session en cours sur le serveur | index unique partiel `bot_session_one_running` sur `(true)` |
| R6 un fichier par session | `UNIQUE (bot_session_id)` |
| R10 e-mail unique, majuscules ou non | index unique sur `lower(email)` |
| R11 texte ou résumé demandé | `CHECK (want_transcript OR want_summary)` |
| Une session échouée a une raison | `CHECK ((status = 'failed') = (failure_reason IS NOT NULL))` |
| R9 conservation | index sur `transcript.created_at` pour la suppression quotidienne |

R2, R5, R7, R12 et R13 dépendent de l'heure actuelle ou de l'utilisateur connecté.
Elles sont donc dans la couche métier (services), avec des tests unitaires.

## Preuve

J'ai lancé les scripts sur `postgres:17-alpine`. Le schéma et les données se chargent sans erreur
(4 utilisateurs, 6 réunions, 4 sessions, 2 fichiers). `db/test.sql` affiche `R10 ok`, `R1 ok`,
`R11 ok`, `R3 ok`, `R4 ok`, `failure reason ok`.
