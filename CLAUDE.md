# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This repository contains multiple Express.js learning projects, each demonstrating progressive complexity levels in Node.js backend development. Projects are organized as incremental versions (mon-serveur, mon-serveur_1, etc.), with each version building upon previous concepts.

## Project Structure

The repository contains several standalone Express projects:

- **mon-serveur**: Basic Express server with simple routes (CommonJS)
- **mon-serveur_1 through mon-serveur_4**: Progressive complexity additions
- **mon-serveur_5**: Introduction to Sequelize ORM
- **mon-serveur_5_Sequelize_pg**: Sequelize + PostgreSQL integration
- **mon-serveur_5_Sequelize_pg_bcrypt**: Adds bcrypt password hashing
- **mon-serveur_5_Sequelize_pg_bcrypt_jwt**: Adds JWT authentication
- **mon-serveur_addMiddleware**: Introduces authentication middleware
- **mon-serveur_addMiddleware_role**: Adds role-based access control (RBAC)
- **mon-serveur_addCurdProducts**: CRUD operations for products
- **mon-serveur_addProductsCartOrder**: Full e-commerce models (Users, Products, Categories, Cart, Orders)

Each project is self-contained with its own `node_modules`, `package.json`, and dependencies.

## Common Commands

### Running a Project

All projects use similar scripts defined in their `package.json`:

```bash
# Start production server
npm start

# Start development server with auto-reload (using nodemon)
npm run dev

# Sync database (for Sequelize-based projects)
npm run sync
```

### Database Synchronization

For projects using Sequelize (mon-serveur_5 onwards):

```bash
# Run the sync script to create/update database tables
node scripts/syncDb.js
```

This script typically uses `sequelize.sync()` to synchronize models with the database.

## Architecture Patterns

### ES Modules vs CommonJS

- **mon-serveur**: Uses CommonJS (`require/module.exports`)
- **mon-serveur_5 onwards**: Uses ES Modules (`import/export`) with `"type": "module"` in package.json

### Application Structure (Advanced Projects)

Projects from `mon-serveur_5_Sequelize_pg_bcrypt_jwt` onwards follow this structure:

```
project/
├── server.js           # Entry point, starts HTTP server
├── app.js             # Express app configuration and routes
├── config/
│   └── database.js    # Sequelize database configuration
├── models/
│   ├── index.js       # Model exports and associations
│   ├── User.js        # User model with bcrypt hooks
│   ├── Product.js
│   ├── Category.js
│   ├── Cart.js
│   ├── CartItem.js
│   ├── Order.js
│   └── OrderItem.js
├── routes/
│   └── authRoutes.js  # Authentication endpoints
├── middleware/
│   ├── authMiddleware.js    # JWT verification
│   └── roleMiddleware.js    # Role-based access control
├── utils/
│   └── jwt.js         # JWT token generation/verification
└── scripts/
    └── syncDb.js      # Database synchronization script
```

### Database Configuration

Database connection is configured via environment variables in `.env` files:

```env
DB_NAME=your_database
DB_USER=your_user
DB_PASSWORD=your_password
DB_HOST=localhost
DB_PORT=5432
NODE_ENV=development
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=3d
PORT=3005
```

Configuration is centralized in `config/database.js` using Sequelize with:
- Connection pooling (max: 5, min: 0)
- Timestamps enabled by default
- Underscored naming convention (snake_case)
- Paranoid mode for soft deletes

### Model Associations

The most advanced project (`mon-serveur_addProductsCartOrder`) implements a complete e-commerce data model:

**User Relations:**
- User `hasMany` Orders
- User `hasOne` Cart

**Product Relations:**
- Category `hasMany` Products
- Product `belongsTo` Category
- Product `hasMany` CartItems
- Product `hasMany` OrderItems

**Cart Relations:**
- Cart `belongsTo` User
- Cart `hasMany` CartItems
- CartItem `belongsTo` Cart and Product

**Order Relations:**
- Order `belongsTo` User
- Order `hasMany` OrderItems
- OrderItem `belongsTo` Order and Product

Associations are initialized in `models/index.js` via the `initAssociations()` function.

### Authentication & Authorization

**JWT Authentication:**
- Tokens generated with user payload (id, email, role, name)
- Token expiration configurable via `JWT_EXPIRES_IN` env variable
- Tokens passed via `Authorization: Bearer <token>` header

**Middleware Chain:**
1. `authMiddleware`: Verifies JWT token, adds `req.user` object
2. `roleMiddleware`: Checks user role permissions
   - `requireAdmin`: Admin-only routes
   - `requireRole(role)`: Specific role required
   - `requireAdminOrManager`: Multiple roles allowed

**User Model Features:**
- Password hashing via bcrypt (salt rounds: 10)
- Automatic password hashing on create/update (Sequelize hooks)
- `comparePassword()` method for password verification
- `toSafeObject()` method to exclude password from responses
- Role-based permissions: 'user', 'admin', 'manager'
- Soft delete support (`isActive` flag and paranoid mode)

### API Response Format

All API responses follow a consistent format:

```javascript
{
  success: true/false,
  message: "Description",
  data: { /* response data */ },
  error: "Error message (if applicable)"
}
```

## Development Workflow

1. **Navigate to desired project directory**
2. **Install dependencies** (if not already done): `npm install`
3. **Configure environment**: Copy/create `.env` file with required variables
4. **Sync database** (for Sequelize projects): `npm run sync`
5. **Start development server**: `npm run dev`

## Testing Endpoints

A test HTML file (`test-post.html`) is included in most projects for manual API testing via browser form submissions.

## Key Dependencies

- **express**: ^5.1.0 - Web framework
- **sequelize**: ^6.37.7 - ORM for database operations
- **pg**: ^8.16.3 - PostgreSQL client
- **bcrypt**: ^6.0.0 - Password hashing
- **jsonwebtoken**: ^9.0.2 - JWT authentication
- **cors**: ^2.8.5 - CORS middleware
- **dotenv**: ^17.2.3 - Environment variable management
- **nodemon**: ^3.1.10 (dev) - Auto-restart on file changes

## Notes

- All environment files (`.env`) are gitignored for security
- Password validation requires minimum 6 characters
- Default port is typically 3005 but configurable via `PORT` env variable
- Database logging is enabled only in development mode
- All timestamps use underscored format (created_at, updated_at, deleted_at)
