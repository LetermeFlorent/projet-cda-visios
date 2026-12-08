const express = require('express'); //charge express bibli

const app = express(); //serveur

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

//start serveur sur le port 3000
app.listen(3000, () => {
  console.log('Serveur lancé sur http://localhost:3000');
});