// app.js
import express from "express";
import cors from "cors";
import { testConnection } from './config/database.js';
import { User } from './models/index.js';
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import authMiddleware from './middleware/authMiddleware.js';
import { requireRole, requireAdmin, requireAdminOrManager } from './middleware/roleMiddleware.js';

const app = express();

// Configuration CORS
app.use(cors({
  origin: '*', // Autorise toutes les origines (modifiez selon vos besoins)
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Middleware pour parser le JSON
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes d'authentification
app.use('/api/auth', authRoutes);

// Routes produits
app.use('/api/products', productRoutes);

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


// TEST

// Route de test de connexion à la base de données
app.get('/api/db/test', async (req, res) => {
  try {
    const connected = await testConnection();
    res.json({
      success: connected,
      message: connected ? 'Connexion à la base de données réussie!' : 'Échec de la connexion'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors du test de connexion',
      error: error.message
    });
  }
});

// Route pour récupérer tous les utilisateurs (route protégée - nécessite authentification)
app.get('/api/users', authMiddleware, async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password'] } // Exclure le mot de passe
    });
    res.json({
      success: true,
      count: users.length,
      data: users,
      requestedBy: req.user.email // Utilisateur qui fait la requête
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des utilisateurs',
      error: error.message
    });
  }
});

// Route protégée de test - Profil utilisateur
app.get('/api/profile', authMiddleware, async (req, res) => {
  res.json({
    success: true,
    message: 'Votre profil',
    data: {
      user: req.user,
      timestamp: new Date().toISOString()
    }
  });
});

// ==================== ROUTES ADMIN UNIQUEMENT ====================

// Route admin - Tableau de bord admin
app.get('/api/admin/dashboard', authMiddleware, requireAdmin, async (req, res) => {
  try {
    const totalUsers = await User.count();
    const activeUsers = await User.count({ where: { isActive: true } });
    const adminCount = await User.count({ where: { role: 'admin' } });
    const managerCount = await User.count({ where: { role: 'manager' } });

    res.json({
      success: true,
      message: 'Tableau de bord admin',
      data: {
        statistics: {
          totalUsers,
          activeUsers,
          adminCount,
          managerCount
        },
        accessedBy: req.user.email,
        accessedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des statistiques',
      error: error.message
    });
  }
});

// Route admin - Désactiver un utilisateur
app.patch('/api/admin/users/:userId/deactivate', authMiddleware, requireAdmin, async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await User.findByPk(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé'
      });
    }

    // Empêcher la désactivation de son propre compte
    if (user.id === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'Vous ne pouvez pas désactiver votre propre compte'
      });
    }

    user.isActive = false;
    await user.save();

    res.json({
      success: true,
      message: 'Utilisateur désactivé avec succès',
      data: user.toSafeObject()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la désactivation',
      error: error.message
    });
  }
});

// ==================== ROUTES ADMIN & MANAGER ====================

// Route admin/manager - Rapports
app.get('/api/reports/users', authMiddleware, requireAdminOrManager, async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: ['id', 'name', 'email', 'role', 'isActive', 'createdAt']
    });

    res.json({
      success: true,
      message: 'Rapport des utilisateurs',
      data: {
        users,
        generatedBy: req.user.email,
        generatedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la génération du rapport',
      error: error.message
    });
  }
});

// ==================== ROUTES MANAGER UNIQUEMENT ====================

// Route manager - Gestion d'équipe
app.get('/api/manager/team', authMiddleware, requireRole('manager'), async (req, res) => {
  try {
    const teamMembers = await User.findAll({
      where: { role: 'user' },
      attributes: { exclude: ['password'] }
    });

    res.json({
      success: true,
      message: 'Membres de l\'équipe',
      data: {
        teamMembers,
        manager: req.user.email,
        count: teamMembers.length
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération de l\'équipe',
      error: error.message
    });
  }
});

// Route pour créer un utilisateur de test
app.post('/api/users', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const user = await User.create({
      name,
      email,
      password,
      role: role || 'user'
    });

    // Retourner l'utilisateur sans le mot de passe
    const userResponse = user.toJSON();
    delete userResponse.password;

    res.status(201).json({
      success: true,
      message: 'Utilisateur créé avec succès',
      data: userResponse
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Erreur lors de la création de l\'utilisateur',
      error: error.message
    });
  }
});

// Route pour tester la vérification du mot de passe
app.post('/api/users/verify-password', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Rechercher l'utilisateur par email
    const user = await User.findOne({ where: { email } });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé'
      });
    }

    // Comparer le mot de passe
    const isPasswordValid = await user.comparePassword(password);

    res.json({
      success: true,
      passwordMatch: isPasswordValid,
      message: isPasswordValid ? 'Mot de passe correct!' : 'Mot de passe incorrect'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la vérification',
      error: error.message
    });
  }
});

// Gestion des routes non trouvées
app.use((req, res) => {
  res.status(404).json({ error: 'Route non trouvée' });
});

export default app;
