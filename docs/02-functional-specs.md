# 2. Spécifications fonctionnelles

Ici, je transforme les besoins de la partie 1 en fonctionnalités, règles et contraintes.

## Rôles

| Rôle | Droits |
|---|---|
| `admin` | Tout : utilisateurs, équipes, canaux, membres, réunions, sessions du bot, tableau de bord |
| `trainer` | Réunions des équipes dont il fait partie : créer, modifier, supprimer les siennes, envoyer le bot, lire les textes, chercher |

Chaque page demande une connexion, dès le premier écran.

## Fonctionnalités

| Id | Fonctionnalité | Rôle |
|---|---|---|
| F1 | Se connecter, se déconnecter | tous |
| F2 | Gérer les utilisateurs (créer, modifier, désactiver, choisir le rôle) | admin |
| F3 | Gérer les équipes et leurs canaux | admin |
| F4 | Ajouter ou retirer des membres d'une équipe | admin |
| F5 | Lister les réunions, filtrer par équipe, canal, date | tous (formateur : ses équipes seulement) |
| F6 | Créer, modifier, supprimer une réunion | admin ; formateur dans ses équipes |
| F7 | Envoyer le bot dans une réunion | admin ; formateur dans ses équipes |
| F8 | Suivre une session du bot : prévue, en cours, terminée, échouée | tous (ses équipes) |
| F9 | Lire le texte et le résumé d'une réunion | tous (ses équipes) |
| F10 | Chercher un mot dans tous les textes | tous (ses équipes) |
| F11 | Tableau de bord : réunions et minutes enregistrées par équipe et par mois | admin |
| F12 | Supprimer les textes plus vieux que la durée de conservation | automatique, chaque jour |

## Règles métier

| Id | Règle |
|---|---|
| R1 | Une réunion finit après son début. |
| R2 | Le bot peut être envoyé seulement à une réunion qui n'est pas encore finie. |
| R3 | Une réunion a au plus une session de bot active (prévue ou en cours). |
| R4 | Une seule session de bot tourne à la fois sur tout le serveur. Un deuxième départ échoue avec un message clair. |
| R5 | Une session passe de `planned` à `running`, puis à `done` ou `failed`. Aucun autre passage. |
| R6 | Une session terminée a exactement un texte. |
| R7 | Un formateur ne voit, ne modifie et ne cherche jamais une réunion hors de ses équipes. |
| R8 | Un utilisateur désactivé ne peut pas se connecter. Ses anciennes réunions restent. |
| R9 | Les textes sont supprimés après `RETENTION_DAYS` jours (365 par défaut). |
| R10 | Les adresses e-mail sont uniques, sans tenir compte des majuscules. |

## Contraintes non fonctionnelles

| Type | Contrainte |
|---|---|
| Sécurité | Mots de passe hachés (Argon2id) ; cookie de session `HttpOnly`, `Secure`, `SameSite` ; chaque saisie validée sur le serveur ; SQL avec paramètres seulement ; rôle vérifié sur chaque route de l'API ; OWASP Top 10 relu |
| Légal | RGPD : minimisation des données, durée de conservation R9, utilisateurs prévenus que la réunion est enregistrée ; accessibilité : RGAA / WCAG 2.1 AA |
| Écoconception | Pages légères, pas de rafraîchissement automatique en boucle, pagination sur les listes, images compressées |
| Qualité | Vérification du style et du format, tests unitaires, tests de bout en bout, tout lancé par la CI à chaque push |
| Déploiement | Conteneurs Docker, une seule commande pour lancer ; HTTPS derrière un proxy inverse |
| Délai | Code fini trois mois avant le mois de l'examen (planning de l'école) |

## Livrables attendus

À la fin du projet, je dois rendre ces éléments.

- Le code source sur un dépôt GitHub privé, avec la CI.
- L'application qui tourne sur un serveur, avec une base de test qu'on peut restaurer.
- Un plan de tests avec les résultats, et un rapport de recette final qui liste les fonctionnalités qui ne marchent pas encore.
- La procédure et les scripts de déploiement.
- Le dossier de projet et les diapositives de présentation.
