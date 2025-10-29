// middleware/roleMiddleware.js

/**
 * Middleware pour vérifier les rôles utilisateur
 * Doit être utilisé APRÈS authMiddleware
 *
 * @param {...string} allowedRoles - Liste des rôles autorisés
 * @returns {Function} Middleware Express
 *
 * @example
 * // Route accessible uniquement aux admins
 * app.get('/api/admin/users', authMiddleware, requireRole('admin'), handler);
 *
 * // Route accessible aux admins et managers
 * app.get('/api/reports', authMiddleware, requireRole('admin', 'manager'), handler);
 */
export const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    // Vérifier que l'utilisateur est authentifié
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentification requise'
      });
    }

    // Vérifier si le rôle de l'utilisateur est dans la liste des rôles autorisés
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Accès refusé. Rôle requis: ${allowedRoles.join(' ou ')}`,
        userRole: req.user.role
      });
    }

    // L'utilisateur a le bon rôle, on continue
    next();
  };
};

/**
 * Middleware pour vérifier si l'utilisateur est admin
 * Raccourci pour requireRole('admin')
 */
export const requireAdmin = requireRole('admin');

/**
 * Middleware pour vérifier si l'utilisateur est admin ou manager
 * Raccourci pour requireRole('admin', 'manager')
 */
export const requireAdminOrManager = requireRole('admin', 'manager');

/**
 * Middleware pour vérifier si l'utilisateur est manager
 * Raccourci pour requireRole('manager')
 */
export const requireManager = requireRole('manager');

/**
 * Middleware pour vérifier si l'utilisateur accède à ses propres données
 * Vérifie que req.params.userId correspond à req.user.id
 */
export const requireOwnerOrAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentification requise'
    });
  }

  const userId = req.params.userId || req.params.id;

  // Autoriser si l'utilisateur est admin ou si c'est ses propres données
  if (req.user.role === 'admin' || req.user.id === userId) {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: 'Vous ne pouvez accéder qu\'à vos propres données'
  });
};

export default requireRole;
