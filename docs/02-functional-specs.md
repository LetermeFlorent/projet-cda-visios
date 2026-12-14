# 2. Spécifications fonctionnelles

Ici, je transforme les besoins de la partie 1 en fonctionnalités, règles et contraintes.
Les rôles et les deux vues suivent l'application utilisée chez IPMS. Les utilisateurs et les administrateurs n'ont pas le même écran.

## Rôles

| Rôle | Droits |
|---|---|
| `admin` | Tableau d'administration : toutes les réunions, envoyer ou annuler le bot, historique, fichiers, accès, liste noire |
| `user` | « Mon espace » : réunions qu'il organise ou où il est invité, demander un enregistrement, l'annuler, lire et masquer ses fichiers |
| `blocked` | Ne peut pas se connecter ; refusé tout de suite s'il est déjà connecté |

Chaque page demande une connexion, dès le premier écran.

## Fonctionnalités

| Id | Fonctionnalité | Rôle |
|---|---|---|
| F1 | Se connecter, se déconnecter | tous |
| F2 | Gérer les accès (créer un compte, choisir le rôle admin / user / blocked) | admin |
| F3 | Liste noire des organisateurs qui refusent le bot | admin |
| F4 | Mes réunions : en cours et à venir, qu'il organise ou où il est invité | user |
| F5 | Lister toutes les réunions : en cours, à venir, historique des 30 derniers jours | admin |
| F6 | Créer, modifier, supprimer une réunion (organisateur, invités, horaire) : remplace le calendrier Teams | admin |
| F7 | Demander un enregistrement (texte et/ou résumé), ou l'annuler avant le départ du bot | user sur ses réunions, admin sur toutes |
| F8 | Suivre une session du bot : prévue, en cours, terminée, échouée | admin |
| F9 | Lire le texte et le résumé d'une réunion | admin |
| F10 | Mes fichiers : lire, télécharger, masquer | user |
| F11 | Supprimer les fichiers plus vieux que la durée de conservation | automatique, chaque jour |

## Règles métier

| Id | Règle |
|---|---|
| R1 | Une réunion finit après son début. |
| R2 | Le bot peut être envoyé seulement à une réunion qui n'est pas encore finie. |
| R3 | Une réunion a au plus une session de bot active (prévue ou en cours). |
| R4 | Une seule session de bot tourne à la fois sur tout le serveur. Un deuxième départ échoue avec un message clair. |
| R5 | Une session passe de `planned` à `running`, puis à `done` ou `failed`. Aucun autre passage. |
| R6 | Une session terminée a exactement un fichier. Elle garde seulement ce qui a été demandé (texte, résumé). |
| R7 | Un utilisateur ne voit jamais une réunion qu'il n'organise pas et où il n'est pas invité. |
| R8 | Un utilisateur bloqué ne peut pas se connecter. Ses anciennes réunions restent. |
| R9 | Les fichiers sont supprimés après `RETENTION_DAYS` jours (365 par défaut). |
| R10 | Les adresses e-mail sont uniques, sans tenir compte des majuscules. |
| R11 | Un enregistrement demande le texte, le résumé, ou les deux ; jamais rien. |
| R12 | Le bot ne va jamais dans une réunion dont l'organisateur est sur la liste noire. |
| R13 | Un administrateur ne peut pas changer son propre rôle. |

## Contraintes non fonctionnelles

| Type | Contrainte |
|---|---|
| Sécurité | Mots de passe hachés (Argon2id) ; jeton de connexion vérifié à chaque requête ; chaque saisie validée sur le serveur ; SQL avec paramètres seulement ; rôle vérifié sur chaque route de l'API ; OWASP Top 10 relu |
| Légal | RGPD : minimisation des données, durée de conservation R9, utilisateurs prévenus que la réunion est enregistrée, liste noire pour ceux qui refusent ; accessibilité : RGAA / WCAG 2.1 AA |
| Écoconception | Pages légères, pas de rafraîchissement automatique en boucle, pagination sur les listes |
| Qualité | Tests unitaires sur les règles et la validation, tests de la base de données |
| Déploiement | Docker pour la base de données, une seule commande pour lancer ; HTTPS |
| Coût | Aucun service payant : le bot d'enregistrement est simulé (les vrais bots sont des abonnements de l'entreprise) |

## Livrables attendus

À la fin du projet, je dois rendre ces éléments.

- Le code source sur GitHub.
- L'application qui fonctionne, avec une base de test qu'on peut restaurer.
- Un plan de tests avec les résultats, et un rapport de recette final qui liste les fonctionnalités qui ne marchent pas encore.
- La procédure et les scripts de déploiement.
- Le dossier de projet et les diapositives de présentation.
