// Importer le module Express avec la syntaxe ESM
import express from 'express';

// Créer une instance de l'application Express
const app = express();

// Définir le port d'écoute
const PORT = 3000;

// Route GET simple - Définir une route simple pour la page d'accueil
app.get('/', (req, res) => {
  res.send('Hello World! ✨ - Bienvenue sur mon serveur Express ! ✨');
});

// Démarrer le serveur et écouter les requêtes sur le port défini
app.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});