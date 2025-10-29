// models/Product.js
import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Product = sequelize.define('Product', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING(200),
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Le nom du produit ne peut pas être vide'
      },
      len: {
        args: [2, 200],
        msg: 'Le nom doit contenir entre 2 et 200 caractères'
      }
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  slug: {
    type: DataTypes.STRING(250),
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
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      isDecimal: {
        msg: 'Le prix doit être un nombre décimal'
      },
      min: {
        args: [0],
        msg: 'Le prix doit être supérieur ou égal à 0'
      }
    }
  },
  compareAtPrice: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    validate: {
      isDecimal: {
        msg: 'Le prix de comparaison doit être un nombre décimal'
      },
      min: {
        args: [0],
        msg: 'Le prix de comparaison doit être supérieur ou égal à 0'
      }
    }
  },
  stock: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      isInt: {
        msg: 'Le stock doit être un nombre entier'
      },
      min: {
        args: [0],
        msg: 'Le stock ne peut pas être négatif'
      }
    }
  },
  sku: {
    type: DataTypes.STRING(100),
    allowNull: true,
    unique: {
      msg: 'Ce SKU existe déjà'
    },
    validate: {
      len: {
        args: [0, 100],
        msg: 'Le SKU ne peut pas dépasser 100 caractères'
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
  images: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    allowNull: true,
    defaultValue: []
  },
  weight: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    comment: 'Poids en kg',
    validate: {
      isDecimal: {
        msg: 'Le poids doit être un nombre décimal'
      },
      min: {
        args: [0],
        msg: 'Le poids doit être supérieur ou égal à 0'
      }
    }
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  isFeatured: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  categoryId: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'categories',
      key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'SET NULL'
  }
}, {
  tableName: 'products',
  timestamps: true,
  paranoid: true,
  underscored: true
});

export default Product;
