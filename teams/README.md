# Application Teams

L'application s'ouvre dans Teams comme une application personnelle avec quatre onglets. Teams charge
chaque onglet depuis le serveur de l'application, donc le serveur doit répondre en HTTPS.

## La lancer sur ce PC seulement

Il y a cinq étapes. Les deux dernières sont à refaire si l'adresse change.

1. Créer une seule fois un certificat local, dans `api/` :

   ```bash
   mkdir -p certs
   openssl req -x509 -newkey rsa:2048 -nodes -days 825 -subj "/CN=localhost" \
     -addext "subjectAltName=DNS:localhost,IP:127.0.0.1" \
     -keyout certs/localhost.key -out certs/localhost.crt
   ```

2. Ajouter `HTTPS_CERT=certs/localhost.crt` et `HTTPS_KEY=certs/localhost.key` dans `.env`, puis
   lancer le serveur (`npm start` dans `api/`).
3. Ouvrir une fois https://localhost:3000 dans le navigateur utilisé pour Teams et accepter le certificat.
4. Construire le paquet : `sh teams/build.sh https://localhost:3000`.
5. Dans Teams : Applications, Gérer vos applications, Charger une application, puis choisir `teams/visios-ipms.zip`.

Les onglets marchent seulement sur le PC où tourne le serveur. Pour l'ouvrir à tout le monde, il faut
mettre l'application sur un serveur avec une adresse HTTPS publique et refaire le paquet avec cette adresse.
