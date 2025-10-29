// models/Order.js
import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Order = sequelize.define('Order', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  orderNumber: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true,
    comment: 'Numéro de commande unique et lisible'
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'RESTRICT'
  },
  status: {
    type: DataTypes.ENUM(
      'pending',
      'processing',
      'shipped',
      'delivered',
      'cancelled',
      'refunded'
    ),
    defaultValue: 'pending',
    allowNull: false
  },
  totalAmount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      isDecimal: {
        msg: 'Le montant total doit être un nombre décimal'
      },
      min: {
        args: [0],
        msg: 'Le montant total doit être supérieur ou égal à 0'
      }
    }
  },
  subtotal: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    comment: 'Sous-total avant taxes et frais de livraison',
    validate: {
      isDecimal: {
        msg: 'Le sous-total doit être un nombre décimal'
      },
      min: {
        args: [0],
        msg: 'Le sous-total doit être supérieur ou égal à 0'
      }
    }
  },
  taxAmount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0,
    validate: {
      isDecimal: {
        msg: 'Le montant des taxes doit être un nombre décimal'
      },
      min: {
        args: [0],
        msg: 'Le montant des taxes doit être supérieur ou égal à 0'
      }
    }
  },
  shippingAmount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0,
    validate: {
      isDecimal: {
        msg: 'Les frais de livraison doivent être un nombre décimal'
      },
      min: {
        args: [0],
        msg: 'Les frais de livraison doivent être supérieurs ou égaux à 0'
      }
    }
  },
  shippingAddress: {
    type: DataTypes.JSONB,
    allowNull: false,
    comment: 'Adresse de livraison complète',
    validate: {
      isValidAddress(value) {
        if (!value.street || !value.city || !value.postalCode || !value.country) {
          throw new Error('L\'adresse de livraison est incomplète');
        }
      }
    }
  },
  billingAddress: {
    type: DataTypes.JSONB,
    allowNull: true,
    comment: 'Adresse de facturation (optionnel, sinon = adresse de livraison)'
  },
  paymentMethod: {
    type: DataTypes.ENUM('credit_card', 'paypal', 'bank_transfer', 'cash_on_delivery'),
    allowNull: false
  },
  paymentStatus: {
    type: DataTypes.ENUM('pending', 'paid', 'failed', 'refunded'),
    defaultValue: 'pending',
    allowNull: false
  },
  paidAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  shippedAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  deliveredAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  cancelledAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Notes de la commande'
  }
}, {
  tableName: 'orders',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      fields: ['user_id']
    },
    {
      fields: ['status']
    },
    {
      fields: ['payment_status']
    },
    {
      fields: ['order_number']
    }
  ]
});

export default Order;
