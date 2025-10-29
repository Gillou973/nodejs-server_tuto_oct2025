// models/CartItem.js
import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const CartItem = sequelize.define('CartItem', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  cartId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'carts',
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
    onDelete: 'CASCADE'
  },
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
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
    comment: 'Prix unitaire au moment de l\'ajout au panier',
    validate: {
      isDecimal: {
        msg: 'Le prix doit être un nombre décimal'
      },
      min: {
        args: [0],
        msg: 'Le prix doit être supérieur ou égal à 0'
      }
    }
  }
}, {
  tableName: 'cart_items',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      unique: true,
      fields: ['cart_id', 'product_id']
    }
  ]
});

export default CartItem;
