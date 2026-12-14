# Visios IPMS

C'est une application web qui envoie un bot dans les réunions Microsoft Teams. Elle garde le texte et le résumé de chaque réunion.
Un formateur voit seulement les réunions de ses équipes. L'équipe administrative voit tout.
Je l'ai faite pour le titre CDA (Concepteur Développeur d'Applications).

## Technologies

J'utilise React 19 et Vite pour le site, Node.js avec Express 5 pour l'API et PostgreSQL 17 pour les données.
Le bot est simulé par `api/scripts/fake-bot.js`.

## Lancement

```bash
cp .env.example .env
docker compose up -d db
cd web && npm install && npm run build && cd ..
cd api && npm install && npm run seed && npm start
```

Ensuite, j'ouvre http://localhost:3000. Dans `api/`, `npm test` lance les tests et `npm run bot` lance le faux bot.

## Documentation

La conception est dans `docs/` : besoins, spécifications fonctionnelles, cas d'utilisation, base de données et architecture.
Les scripts de la base de données sont dans `db/` et le paquet de l'application Teams est dans `teams/`.
