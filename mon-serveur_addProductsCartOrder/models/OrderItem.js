// models/OrderItem.js
import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const OrderItem = sequelize.define('OrderItem', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  orderId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'orders',
      key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE'
  },
  productId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'products',
      key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'RESTRICT'
  },
  productName: {
    type: DataTypes.STRING(200),
    allowNull: false,
    comment: 'Nom du produit au moment de la commande'
  },
  productSku: {
    type: DataTypes.STRING(100),
    allowNull: true,
    comment: 'SKU du produit au moment de la commande'
  },
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      isInt: {
        msg: 'La quantité doit être un nombre entier'
      },
      min: {
        args: [1],
        msg: 'La quantité doit être au moins 1'
      }
    }
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    comment: 'Prix unitaire au moment de la commande',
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
  subtotal: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    comment: 'Prix unitaire × quantité',
    validate: {
      isDecimal: {
        msg: 'Le sous-total doit être un nombre décimal'
      },
      min: {
        args: [0],
        msg: 'Le sous-total doit être supérieur ou égal à 0'
      }
    }
  }
}, {
  tableName: 'order_items',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      fields: ['order_id']
    },
    {
      fields: ['product_id']
    }
  ]
});

export default OrderItem;
