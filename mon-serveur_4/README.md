# 🌱 README_server.md  
### Pour mettre en place un serveur server.js simple avec Express et Node.js (Backend)
# En CommonJS (CJS). 
---

## 🧩 Objectif
1. Initialisation du projet
Tout d'abord, créez un nouveau dossier pour votre projet, naviguez à l'intérieur de celui-ci via votre terminal, et initialisez un projet Node.js.

---

### ▶️ Commande :
```bash
mkdir mon-serveur
cd mon-serveur
npm init -y
```
### résultat :
Wrote to /media/gilles/JARVIS/NodeJS/mon-serveur/package.json:

{
  "name": "mon-serveur",
  "version": "1.0.0",
  "description": "---",
  "main": "server.js",
  "scripts": {
    "test": "echo \"Error: no test specified\" && exit 1",
    "start": "node server.js"
  },
  "keywords": [],
  "author": "",
  "license": "ISC"
}

---

## 🌱 Cette commande crée un fichier package.json qui gérera les dépendances de votre projet.

### ▶️ Commande :
```bash
npm install express
```

---

## 3. Création du code dans le fichier server.js

```JavaScript :

// Importer le module Express
const express = require('express');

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

```

### 🎯 Explication du code :

require('express') : Importe la bibliothèque Express.

express() : Crée votre application Express.

app.get('/', ...) : Définit une route pour les requêtes HTTP GET sur l'URL racine (/).
http://localhost:3000/ dans le navigateur.
Quand cette route est atteinte, le serveur renvoie "Hello World! - Bienvenue sur mon serveur Express !".

app.listen(PORT, ...) : Démarre le serveur sur le port spécifié (3000 par défaut) et affiche un message dans la console une fois qu'il est prêt.:


### Lancer le serveur :
```bash 
node server.js
```

### Pour le développement
### Installez nodemon pour redémarrer automatiquement le serveur lors des modifications ::
```bash 
npm install --save-dev nodemon
npm install nodemon --save-dev
```

### Ajouter ce script dans package.json:
```json
"scripts": {
  "start": "node server.js",
  "dev": "nodemon server.js"
}
```

### Puis lancez avec :
```bash 
npm run dev
```
Voilà ! Vous avez un serveur Express fonctionnel. Besoin d'ajouter d'autres fonctionnalités (middleware, routes, etc.) ?


### Voici la conversion en ESM :

```Javascript
// Importer le module Express avec la syntaxe ESM
import express from 'express';
```
```Javascript
// Au lieu de : 
const express = require('express'); // syntaxe CommonJS
```

# Modification du package.json
# Ajoutez "type": "module" dans votre package.json :
```json
{
  "name": "simple-express-server",
  "version": "1.0.0",
  "type": "module", // <--- ici
  "description": "Un simple serveur Express",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "keywords": [],
  "author": "",
  "license": "ISC",
  "dependencies": {
    "express": "^5.1.0"
  },
  "devDependencies": {
    "nodemon": "^3.1.10"
  }
}
```

### Ajout de Routes dans server.js

```Javascript
// Route principale
app.get('/', (req, res) => {
  res.json({
    message: 'Hello World! ✨ - Bienvenue sur mon serveur Express ! ✨',
    status: 'OK'
  });
});

// Route de test
app.get('/api/hello', (req, res) => {
  res.json({ message: 'Hello World! ✨' });
});

// Route avec paramètre
app.get('/api/hello/:name', (req, res) => {
  const { name } = req.params;
  res.json({ message: `Bonjour ${name}!` });
});

// Gestion des routes non trouvées
app.use((req, res) => {
  res.status(404).json({ error: 'Route non trouvée' });
});
```

### Ajout de CORS, Middleware pour parser le JSON et de la Route POST dans server.js
```Javascript
// Configuration CORS
app.use(cors({
  origin: '*', // Autorise toutes les origines (modifiez selon vos besoins)
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Middleware pour parser le JSON
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Route POST exemple
app.post('/api/data', (req, res) => {
  const data = req.body;
  res.json({
    message: 'Données reçues',
    received: data
  });
});
```

### Création de .env :
PORT=3000