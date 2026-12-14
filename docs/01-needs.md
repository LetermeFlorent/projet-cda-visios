# 1. Besoins (rapport d'audit)

Cette partie reste non technique. Elle dit ce que le client demande, avec le moins d'interprétation possible.

## Contexte

IPMS forme des professionnels du sport dans plusieurs écoles. Le personnel fait beaucoup de réunions en ligne sur Microsoft Teams.
Ce sont des cours, des réunions d'équipe et des suivis d'apprenants.

## Ce que le client demande

Le besoin vient du responsable de mon service : enregistrer automatiquement les réunions de l'entreprise.
Pendant nos échanges, trois demandes sont ressorties.

- Personne n'écrit les comptes rendus, et les personnes absentes n'ont rien à lire.
- Chaque personne choisit ce qu'elle veut : le texte complet, le résumé, ou les deux.
- Une personne voit seulement ses propres réunions, l'équipe informatique voit tout. Certaines personnes refusent le bot dans leurs réunions.

J'ai ajouté moi-même la durée de conservation des fichiers, car ils contiennent des données personnelles (RGPD).

## Qui l'utilise

| Utilisateur | Besoin |
|---|---|
| Administrateur (équipe informatique) | Voir toutes les réunions en direct, envoyer le bot, lire l'historique, gérer les accès et la liste noire |
| Utilisateur | Voir ses réunions, demander un enregistrement (texte et/ou résumé), l'annuler, lire ses fichiers |
| Bloqué | Aucun accès |

## Hors du périmètre de cette version

Je laisse trois parties pour une version suivante.

- Le lien direct avec Microsoft Teams (les réunions sont saisies à la main dans l'application).
- Le vrai enregistrement audio et la transcription de la voix. Les vrais bots d'enregistrement sont des abonnements payants liés à l'entreprise.
  Je ne peux pas les utiliser pour ce projet, donc le bot est simulé et renvoie un texte d'exemple.
- Le résumé écrit par une IA (le résumé est tapé ou généré par une fonction simple qui le remplace).

Je pourrai les ajouter plus tard sans changer la base de données.
