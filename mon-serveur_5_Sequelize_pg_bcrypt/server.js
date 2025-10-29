import dotenv from 'dotenv';
import app from "./app.js";

dotenv.config();

const PORT = Number(process.env.PORT) || 3005;


// Démarrage du serveur
app.listen(PORT, () => {
  console.log(`🚀Serveur démarré sur http://localhost:${PORT}`);
});
