// models/index.js
import sequelize from '../config/database.js';
import User from './User.js';
import Category from './Category.js';
import Product from './Product.js';
import Cart from './Cart.js';
import CartItem from './CartItem.js';
import Order from './Order.js';
import OrderItem from './OrderItem.js';

// Objet contenant tous les modèles
const models = {
  User,
  Category,
  Product,
  Cart,
  CartItem,
  Order,
  OrderItem
};

// Fonction pour initialiser les associations
export const initAssociations = () => {
  // Relations User
  User.hasMany(Order, { foreignKey: 'userId', as: 'orders' });
  User.hasOne(Cart, { foreignKey: 'userId', as: 'cart' });

  // Relations Category
  Category.hasMany(Product, { foreignKey: 'categoryId', as: 'products' });

  // Relations Product
  Product.belongsTo(Category, { foreignKey: 'categoryId', as: 'category' });
  Product.hasMany(CartItem, { foreignKey: 'productId', as: 'cartItems' });
  Product.hasMany(OrderItem, { foreignKey: 'productId', as: 'orderItems' });

  // Relations Cart
  Cart.belongsTo(User, { foreignKey: 'userId', as: 'user' });
  Cart.hasMany(CartItem, { foreignKey: 'cartId', as: 'items' });

  // Relations CartItem
  CartItem.belongsTo(Cart, { foreignKey: 'cartId', as: 'cart' });
  CartItem.belongsTo(Product, { foreignKey: 'productId', as: 'product' });

  // Relations Order
  Order.belongsTo(User, { foreignKey: 'userId', as: 'user' });
  Order.hasMany(OrderItem, { foreignKey: 'orderId', as: 'items' });

  // Relations OrderItem
  OrderItem.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });
  OrderItem.belongsTo(Product, { foreignKey: 'productId', as: 'product' });

  console.log('✅ Associations des modèles initialisées');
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

// Initialiser les associations
initAssociations();

export { sequelize, User, Category, Product, Cart, CartItem, Order, OrderItem };
export default models;
