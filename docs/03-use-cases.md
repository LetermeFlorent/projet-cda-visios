# 3. Cas d'utilisation

Le diagramme de cas d'utilisation UML est en PlantUML. L'extension VS Code « PlantUML » l'affiche.
Les diagrammes de séquence sont en Mermaid. GitHub et VS Code les affichent.

## Diagramme de cas d'utilisation

```plantuml
@startuml
left to right direction
actor Utilisateur
actor Admin
actor "Bot (simulé)" as Bot
actor "Tâche planifiée" as Cron

rectangle "Visios IPMS" {
  usecase "Se connecter / se déconnecter" as UC1
  usecase "Voir mes réunions" as UC4
  usecase "Demander un enregistrement\n(texte et/ou résumé)" as UC7
  usecase "Annuler un enregistrement" as UC7b
  usecase "Lire / télécharger / cacher mes fichiers" as UC10
  usecase "Voir toutes les réunions (en cours, à venir, historique)" as UC5
  usecase "Créer / modifier / supprimer une réunion" as UC6
  usecase "Envoyer le bot" as UC7a
  usecase "Lire le fichier d'une réunion" as UC9
  usecase "Gérer les accès" as UC2
  usecase "Gérer la liste noire" as UC3
  usecase "Enregistrer la réunion et envoyer le fichier" as UC13
  usecase "Supprimer les vieux fichiers" as UC12
}

Utilisateur --> UC1
Utilisateur --> UC4
Utilisateur --> UC7
Utilisateur --> UC7b
Utilisateur --> UC10
Admin --> UC1
Admin --> UC5
Admin --> UC6
Admin --> UC7a
Admin --> UC7b
Admin --> UC9
Admin --> UC2
Admin --> UC3
Bot --> UC13
Cron --> UC12
@enduml
```

Les deux acteurs ont des vues séparées. L'utilisateur travaille dans « Mon espace », l'administrateur sur le tableau.

## Cas principal : demander un enregistrement (UC7)

| Élément | Contenu |
|---|---|
| Acteur | Utilisateur (organisateur ou invité de la réunion) ; administrateur avec « Envoyer le bot » |
| Avant | Connecté ; la réunion existe et n'est pas finie |
| Scénario principal | 1. L'utilisateur coche « Texte » et/ou « Résumé » sur une de ses réunions. 2. Il clique sur « Demander l'enregistrement ». 3. Le serveur vérifie R7, R2, R12, R11, R3. 4. La session est enregistrée en `planned`. 5. À l'heure de début, le bot la passe en `running` (R4). 6. À la fin, le bot envoie le fichier ; seul ce qui a été demandé est gardé ; la session passe en `done`. 7. L'utilisateur le lit dans « Mes fichiers ». |
| Erreurs | Réunion qui n'est pas la sienne -> 404. Réunion finie -> 409. Organisateur sur la liste noire -> 403. Rien de coché -> 400. Session déjà active -> 409. Un autre bot tourne à l'heure de début -> session `failed`, raison « Aucun bot libre. » |
| Après | Session `done` avec un fichier, ou `failed` avec une raison |

## Séquence : demander un enregistrement

```mermaid
sequenceDiagram
  actor U as Utilisateur
  participant F as Site React
  participant A as API (Express)
  participant S as botService
  participant R as Repositories
  participant D as PostgreSQL
  U->>F: coche texte / résumé, clique sur "Demander l'enregistrement"
  F->>A: POST /api/me/meetings/:id/record (jeton)
  A->>A: vérifie le jeton, pas bloqué, les données
  A->>S: send(user, meetingId, choice)
  S->>R: meetings.findVisible(user, meetingId)
  R->>D: SELECT ... WHERE id = $3 AND (organisateur ou invité)
  D-->>R: réunion ou rien
  alt ni organisateur ni invité
    S-->>A: NotFound
    A-->>F: 404
  else réunion terminée (R2)
    S-->>A: Conflict
    A-->>F: 409
  else organisateur sur la liste noire (R12)
    S-->>A: Forbidden
    A-->>F: 403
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
  participant S as botService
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
