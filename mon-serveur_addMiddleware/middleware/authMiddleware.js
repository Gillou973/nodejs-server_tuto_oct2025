// middleware/authMiddleware.js
import { verifyToken, extractTokenFromHeader } from '../utils/jwt.js';
import { User } from '../models/index.js';

/**
 * Middleware pour vérifier l'authentification JWT
 * Ajoute l'utilisateur dans req.user si le token est valide
 */
export const authMiddleware = async (req, res, next) => {
  try {
    // Récupérer le token du header Authorization
    const authHeader = req.headers.authorization;
    const token = extractTokenFromHeader(authHeader);

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Token d\'authentification manquant'
      });
    }

    // Vérifier et décoder le token
    const decoded = verifyToken(token);

    // Récupérer l'utilisateur depuis la base de données
    const user = await User.findByPk(decoded.id, {
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Utilisateur non trouvé'
      });
    }

    // Vérifier si l'utilisateur est actif
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Compte désactivé. Contactez l\'administrateur.'
      });
    }

    // Ajouter l'utilisateur à la requête
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: error.message === 'Token invalide ou expiré'
        ? error.message
        : 'Authentification échouée',
      error: error.message
    });
  }
};

/**
 * Middleware optionnel pour vérifier l'authentification
 * Continue même si le token n'est pas fourni ou invalide
 * Utile pour les routes qui peuvent être publiques ou privées
 */
export const optionalAuthMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = extractTokenFromHeader(authHeader);

    if (token) {
      const decoded = verifyToken(token);
      const user = await User.findByPk(decoded.id, {
        attributes: { exclude: ['password'] }
      });

      if (user && user.isActive) {
        req.user = user;
      }
    }
  } catch (error) {
    // On ignore les erreurs et on continue sans utilisateur authentifié
    req.user = null;
  }

  next();
};

export default authMiddleware;
