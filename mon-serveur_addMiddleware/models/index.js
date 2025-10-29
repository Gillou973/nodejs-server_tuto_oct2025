// models/index.js
import sequelize from '../config/database.js';
import User from './User.js';

// Objet contenant tous les modèles
const models = {
  User
};

// Fonction pour initialiser les associations (à utiliser plus tard)
export const initAssociations = () => {
  // Les associations seront définies ici quand vous aurez plus de modèles
  // Exemple: User.hasMany(models.Order);
};

// Fonction pour synchroniser la base de données
export const syncDatabase = async (options = {}) => {
  try {
    await sequelize.sync(options);
    console.log('✅ Base de données synchronisée avec succès!');
  } catch (error) {
    console.error('❌ Erreur lors de la synchronisation:', error.message);
    throw error;
  }
};

export { sequelize, User };
export default models;
