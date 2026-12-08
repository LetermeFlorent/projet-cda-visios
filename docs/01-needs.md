# 1. Besoins (rapport d'audit)

Cette partie reste non technique. Elle dit ce que le client demande, avec le moins d'interprétation possible.

## Contexte

IPMS forme des professionnels du sport dans plusieurs écoles. Les formateurs et le personnel font beaucoup de réunions en ligne
dans les canaux Microsoft Teams. Ce sont des cours, des réunions d'équipe et des suivis d'apprenants.

## Ce que le client demande

Le besoin vient du responsable de mon service : enregistrer automatiquement les réunions de l'entreprise.
Pendant nos échanges, trois demandes sont ressorties.

- Personne n'écrit les comptes rendus, et les personnes absentes n'ont rien à lire.
- Un formateur voit seulement les réunions de ses équipes, l'équipe administrative voit tout.
- L'équipe administrative veut savoir combien de réunions chaque équipe fait par mois.

J'ai ajouté moi-même la durée de conservation des fichiers, car ils contiennent des données personnelles (RGPD).

## Qui l'utilise

| Utilisateur | Besoin |
|---|---|
| Administrateur (équipe administrative) | Gérer les utilisateurs, les équipes et les canaux ; voir toutes les réunions ; voir les chiffres d'activité |
| Formateur | Voir les réunions de ses équipes, envoyer le bot, lire les textes et les résumés, chercher dans les anciens |

## Hors du périmètre de cette version

Je laisse trois parties pour une version suivante.

- Le lien direct avec Microsoft Teams (les réunions sont saisies à la main dans l'application).
- Le vrai enregistrement audio et la transcription de la voix (le bot est simulé et renvoie un texte d'exemple).
- Le résumé écrit par une IA (le résumé est tapé ou généré par une fonction simple qui le remplace).

Je pourrai les ajouter plus tard sans changer la base de données.
