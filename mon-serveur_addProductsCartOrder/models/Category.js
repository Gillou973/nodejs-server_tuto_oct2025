// models/Category.js
import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Category = sequelize.define('Category', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: {
      msg: 'Cette catégorie existe déjà'
    },
    validate: {
      notEmpty: {
        msg: 'Le nom de la catégorie ne peut pas être vide'
      },
      len: {
        args: [2, 100],
        msg: 'Le nom doit contenir entre 2 et 100 caractères'
      }
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  slug: {
    type: DataTypes.STRING(150),
    allowNull: false,
    unique: {
      msg: 'Ce slug existe déjà'
    },
    validate: {
      notEmpty: {
        msg: 'Le slug ne peut pas être vide'
      },
      is: {
        args: /^[a-z0-9-]+$/,
        msg: 'Le slug ne peut contenir que des lettres minuscules, chiffres et tirets'
      }
    }
  },
  imageUrl: {
    type: DataTypes.STRING(255),
    allowNull: true,
    validate: {
      isUrl: {
        msg: 'Format URL invalide'
      }
    }
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName: 'categories',
  timestamps: true,
  paranoid: true,
  underscored: true
});

export default Category;
