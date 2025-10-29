// routes/productRoutes.js
import express from 'express';
import { Product, Category } from '../models/index.js';
import authMiddleware from '../middleware/authMiddleware.js';
import { requireAdmin } from '../middleware/roleMiddleware.js';
import { Op } from 'sequelize';

const router = express.Router();

/**
 * GET /api/products
 * Liste des produits avec pagination, filtres et recherche
 */
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search,
      categoryId,
      isActive,
      isFeatured,
      minPrice,
      maxPrice,
      sortBy = 'createdAt',
      order = 'DESC'
    } = req.query;

    // Construire les conditions de filtrage
    const where = {};

    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } },
        { sku: { [Op.iLike]: `%${search}%` } }
      ];
    }

    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (isActive !== undefined) {
      where.isActive = isActive === 'true';
    }

    if (isFeatured !== undefined) {
      where.isFeatured = isFeatured === 'true';
    }

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price[Op.gte] = parseFloat(minPrice);
      if (maxPrice) where.price[Op.lte] = parseFloat(maxPrice);
    }

    // Pagination
    const offset = (parseInt(page) - 1) * parseInt(limit);

    // Récupérer les produits
    const { count, rows: products } = await Product.findAndCountAll({
      where,
      include: [
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'name', 'slug']
        }
      ],
      limit: parseInt(limit),
      offset,
      order: [[sortBy, order.toUpperCase()]],
      distinct: true
    });

    res.json({
      success: true,
      data: {
        products,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / parseInt(limit))
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des produits',
      error: error.message
    });
  }
});

/**
 * GET /api/products/:id
 * Détails d'un produit
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findByPk(id, {
      include: [
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'name', 'slug', 'description']
        }
      ]
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produit non trouvé'
      });
    }

    res.json({
      success: true,
      data: product
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération du produit',
      error: error.message
    });
  }
});

/**
 * POST /api/products
 * Créer un nouveau produit (Admin uniquement)
 */
router.post('/', authMiddleware, requireAdmin, async (req, res) => {
  try {
    const {
      name,
      description,
      slug,
      price,
      compareAtPrice,
      stock,
      sku,
      imageUrl,
      images,
      weight,
      isActive,
      isFeatured,
      categoryId
    } = req.body;

    // Validation des champs requis
    if (!name || !slug || price === undefined || stock === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Les champs name, slug, price et stock sont requis'
      });
    }

    // Vérifier si le slug existe déjà
    const existingProduct = await Product.findOne({ where: { slug } });
    if (existingProduct) {
      return res.status(409).json({
        success: false,
        message: 'Un produit avec ce slug existe déjà'
      });
    }

    // Vérifier si le SKU existe (si fourni)
    if (sku) {
      const existingSku = await Product.findOne({ where: { sku } });
      if (existingSku) {
        return res.status(409).json({
          success: false,
          message: 'Un produit avec ce SKU existe déjà'
        });
      }
    }

    // Vérifier que la catégorie existe (si fournie)
    if (categoryId) {
      const category = await Category.findByPk(categoryId);
      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Catégorie non trouvée'
        });
      }
    }

    // Créer le produit
    const product = await Product.create({
      name,
      description,
      slug,
      price,
      compareAtPrice,
      stock,
      sku,
      imageUrl,
      images: images || [],
      weight,
      isActive: isActive !== undefined ? isActive : true,
      isFeatured: isFeatured !== undefined ? isFeatured : false,
      categoryId
    });

    // Récupérer le produit avec la catégorie
    const productWithCategory = await Product.findByPk(product.id, {
      include: [
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'name', 'slug']
        }
      ]
    });

    res.status(201).json({
      success: true,
      message: 'Produit créé avec succès',
      data: productWithCategory
    });
  } catch (error) {
    // Gestion des erreurs de validation Sequelize
    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Erreur de validation',
        errors: error.errors.map(e => e.message)
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création du produit',
      error: error.message
    });
  }
});

/**
 * PUT /api/products/:id
 * Mettre à jour un produit (Admin uniquement)
 */
router.put('/:id', authMiddleware, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      description,
      slug,
      price,
      compareAtPrice,
      stock,
      sku,
      imageUrl,
      images,
      weight,
      isActive,
      isFeatured,
      categoryId
    } = req.body;

    // Trouver le produit
    const product = await Product.findByPk(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produit non trouvé'
      });
    }

    // Vérifier si le slug est modifié et existe déjà
    if (slug && slug !== product.slug) {
      const existingProduct = await Product.findOne({ where: { slug } });
      if (existingProduct) {
        return res.status(409).json({
          success: false,
          message: 'Un produit avec ce slug existe déjà'
        });
      }
    }

    // Vérifier si le SKU est modifié et existe déjà
    if (sku && sku !== product.sku) {
      const existingSku = await Product.findOne({ where: { sku } });
      if (existingSku) {
        return res.status(409).json({
          success: false,
          message: 'Un produit avec ce SKU existe déjà'
        });
      }
    }

    // Vérifier que la catégorie existe (si modifiée)
    if (categoryId && categoryId !== product.categoryId) {
      const category = await Category.findByPk(categoryId);
      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Catégorie non trouvée'
        });
      }
    }

    // Mettre à jour le produit
    await product.update({
      name: name !== undefined ? name : product.name,
      description: description !== undefined ? description : product.description,
      slug: slug !== undefined ? slug : product.slug,
      price: price !== undefined ? price : product.price,
      compareAtPrice: compareAtPrice !== undefined ? compareAtPrice : product.compareAtPrice,
      stock: stock !== undefined ? stock : product.stock,
      sku: sku !== undefined ? sku : product.sku,
      imageUrl: imageUrl !== undefined ? imageUrl : product.imageUrl,
      images: images !== undefined ? images : product.images,
      weight: weight !== undefined ? weight : product.weight,
      isActive: isActive !== undefined ? isActive : product.isActive,
      isFeatured: isFeatured !== undefined ? isFeatured : product.isFeatured,
      categoryId: categoryId !== undefined ? categoryId : product.categoryId
    });

    // Récupérer le produit mis à jour avec la catégorie
    const updatedProduct = await Product.findByPk(id, {
      include: [
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'name', 'slug']
        }
      ]
    });

    res.json({
      success: true,
      message: 'Produit mis à jour avec succès',
      data: updatedProduct
    });
  } catch (error) {
    // Gestion des erreurs de validation Sequelize
    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Erreur de validation',
        errors: error.errors.map(e => e.message)
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du produit',
      error: error.message
    });
  }
});

/**
 * DELETE /api/products/:id
 * Supprimer un produit (soft delete) (Admin uniquement)
 */
router.delete('/:id', authMiddleware, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findByPk(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produit non trouvé'
      });
    }

    // Soft delete
    await product.destroy();

    res.json({
      success: true,
      message: 'Produit supprimé avec succès'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression du produit',
      error: error.message
    });
  }
});

/**
 * PATCH /api/products/:id/stock
 * Mettre à jour le stock d'un produit (Admin uniquement)
 */
router.patch('/:id/stock', authMiddleware, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { stock } = req.body;

    if (stock === undefined || stock < 0) {
      return res.status(400).json({
        success: false,
        message: 'Le stock doit être un nombre positif ou égal à zéro'
      });
    }

    const product = await Product.findByPk(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produit non trouvé'
      });
    }

    await product.update({ stock });

    res.json({
      success: true,
      message: 'Stock mis à jour avec succès',
      data: {
        id: product.id,
        name: product.name,
        stock: product.stock
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du stock',
      error: error.message
    });
  }
});

export default router;
