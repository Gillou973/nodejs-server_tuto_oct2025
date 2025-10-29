import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3005;

// Configuration CORS
app.use(cors({
  origin: '*', // Autorise toutes les origines (modifiez selon vos besoins)
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Middleware pour parser le JSON
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Route principale
app.get('/', (req, res) => {
  res.json({
    message: 'Bienvenue sur le serveur Express! Routes get, post, en test !✨',
    status: 'OK'
  });
});

// Route de test
app.get('/api/hello', (req, res) => {
  res.json({ message: 'Hello World! ✨✨✨' });
});

// Route avec paramètre
app.get('/api/hello/:name', (req, res) => {
  const { name } = req.params;
  res.json({ message: `Bonjour ${name}!` });
});

// Route POST exemple
app.post('/api/data', (req, res) => {
  const data = req.body;
  res.json({
    message: 'Données reçues',
    received: data
  });
});

// Gestion des routes non trouvées
app.use((req, res) => {
  res.status(404).json({ error: 'Route non trouvée' });
});

// Démarrage du serveur
app.listen(PORT, () => {
  console.log(`🚀Serveur démarré sur http://localhost:${PORT}`);
});
