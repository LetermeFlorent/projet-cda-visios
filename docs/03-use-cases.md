# 3. Cas d'utilisation

Le diagramme de cas d'utilisation UML est en PlantUML. L'extension VS Code « PlantUML » l'affiche.
Les diagrammes de séquence sont en Mermaid. GitHub et VS Code les affichent.

## Diagramme de cas d'utilisation

```plantuml
@startuml
left to right direction
actor Formateur
actor Admin
actor "Bot (simulé)" as Bot
actor "Tâche planifiée" as Cron
Formateur <|-- Admin

rectangle "Visios IPMS" {
  usecase "Se connecter / se déconnecter" as UC1
  usecase "Lister les réunions" as UC5
  usecase "Créer / modifier / supprimer une réunion" as UC6
  usecase "Envoyer le bot" as UC7
  usecase "Suivre la session du bot" as UC8
  usecase "Lire le texte et le résumé" as UC9
  usecase "Chercher dans les textes" as UC10
  usecase "Gérer les utilisateurs" as UC2
  usecase "Gérer les équipes et les canaux" as UC3
  usecase "Gérer les membres des équipes" as UC4
  usecase "Voir le tableau de bord" as UC11
  usecase "Enregistrer la réunion et envoyer le texte" as UC13
  usecase "Supprimer les vieux textes" as UC12
}

Formateur --> UC1
Formateur --> UC5
Formateur --> UC6
Formateur --> UC7
Formateur --> UC8
Formateur --> UC9
Formateur --> UC10
Admin --> UC2
Admin --> UC3
Admin --> UC4
Admin --> UC11
UC7 ..> UC5 : <<include>>
Bot --> UC13
Cron --> UC12
@enduml
```

L'administrateur a tous les cas d'utilisation du formateur, sans la limite des équipes.

## Cas principal : envoyer le bot (UC7)

| Élément | Contenu |
|---|---|
| Acteur | Formateur (membre de l'équipe de la réunion) ou administrateur |
| Avant | Connecté ; la réunion existe et n'est pas finie |
| Scénario principal | 1. L'utilisateur ouvre la réunion. 2. Il clique sur « Envoyer le bot ». 3. Le serveur vérifie le rôle, l'équipe, R2, R3. 4. La session est enregistrée en `planned`. 5. À l'heure de début, le bot la passe en `running` (R4). 6. À la fin, le bot envoie le texte ; la session passe en `done`. 7. L'utilisateur le lit. |
| Erreurs | Pas dans l'équipe -> 403. Réunion finie -> 409 « Réunion déjà finie ». Session déjà active -> 409. Un autre bot tourne à l'heure de début -> session `failed`, raison « Aucun bot libre ». |
| Après | Session `done` avec un texte, ou `failed` avec une raison |

## Séquence : envoyer le bot

```mermaid
sequenceDiagram
  actor U as Formateur
  participant F as Site React
  participant A as API (Express)
  participant S as BotSessionService
  participant R as Repositories
  participant D as PostgreSQL
  U->>F: clique sur "Envoyer le bot"
  F->>A: POST /api/meetings/:id/bot-sessions (cookie)
  A->>A: vérifie la session et le rôle
  A->>S: schedule(meetingId, userId)
  S->>R: meetings.findVisibleById(meetingId, userId)
  R->>D: SELECT ... WHERE id = $1 AND équipe visible
  D-->>R: réunion ou rien
  alt introuvable ou hors de l'équipe
    S-->>A: NotFound
    A-->>F: 404
  else réunion terminée
    S-->>A: Conflict
    A-->>F: 409
  else ok
    S->>R: botSessions.insert(planned)
    R->>D: INSERT ... (index unique R3)
    D-->>R: ligne
    S-->>A: session
    A-->>F: 201 + session
    F-->>U: état "prévu"
  end
```

## Séquence : le bot envoie la transcription

```mermaid
sequenceDiagram
  participant B as Bot (simulé)
  participant A as API (Express)
  participant S as BotSessionService
  participant D as PostgreSQL
  B->>A: POST /api/bot/sessions/:id/start (jeton du bot)
  A->>S: start(id)
  S->>D: UPDATE status = 'running' (index unique R4)
  alt un autre bot tourne déjà
    D-->>S: violation d'unicité
    S->>D: UPDATE status = 'failed', raison
    A-->>B: 409
  else ok
    A-->>B: 200
    B->>A: POST /api/bot/sessions/:id/transcript (texte)
    A->>S: finish(id, texte)
    S->>D: BEGIN; INSERT transcript; UPDATE status = 'done'; COMMIT
    A-->>B: 201
  end
```
