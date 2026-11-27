import mongoose from 'mongoose';
import Product from '../models/Product.js';

// POST /api/products - create a product
export const createProduct = async (req, res, next) => {
  try {
    const { name, category, price, stock, description } = req.body;

    const product = await Product.create({
      name,
      category,
      price,
      stock,
      description
    });

    return res.status(201).json({
      success: true,
      message: 'Product created successfully.',
      data: product
    });
  } catch (error) {
    return next(error);
  }
};

// GET /api/products - get products with search, filter, sort, and pagination
export const getProducts = async (req, res, next) => {
  try {
    const {
      search,
      category,
      minPrice,
      maxPrice,
      sort = 'newest',
      page = '1',
      limit = '10'
    } = req.query;

    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    if (!Number.isInteger(pageNumber) || pageNumber < 1 ||
        !Number.isInteger(limitNumber) || limitNumber < 1 || limitNumber > 100) {
      return res.status(400).json({
        success: false,
        message: 'Page must be >= 1 and limit must be between 1 and 100.'
      });
    }

    const filter = {};

    if (search?.trim()) {
      filter.name = { $regex: search.trim(), $options: 'i' };
    }

    if (category?.trim()) {
      filter.category = { $regex: `^${escapeRegex(category.trim())}$`, $options: 'i' };
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined) {
        const value = Number(minPrice);
        if (!Number.isFinite(value) || value < 0) {
          return res.status(400).json({ success: false, message: 'minPrice must be a non-negative number.' });
        }
        filter.price.$gte = value;
      }
      if (maxPrice !== undefined) {
        const value = Number(maxPrice);
        if (!Number.isFinite(value) || value < 0) {
          return res.status(400).json({ success: false, message: 'maxPrice must be a non-negative number.' });
        }
        filter.price.$lte = value;
      }
    }

    if (filter.price?.$gte !== undefined && filter.price?.$lte !== undefined &&
        filter.price.$gte > filter.price.$lte) {
      return res.status(400).json({ success: false, message: 'minPrice cannot be greater than maxPrice.' });
    }

    const sortOptions = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      name_asc: { name: 1 },
      name_desc: { name: -1 }
    };

    if (!sortOptions[sort]) {
      return res.status(400).json({
        success: false,
        message: 'Invalid sort value. Use newest, oldest, price_asc, price_desc, name_asc, or name_desc.'
      });
    }

    const skip = (pageNumber - 1) * limitNumber;
    const [products, total] = await Promise.all([
      Product.find(filter).sort(sortOptions[sort]).skip(skip).limit(limitNumber),
      Product.countDocuments(filter)
    ]);

    return res.status(200).json({
      success: true,
      message: 'Products retrieved successfully.',
      pagination: {
        total,
        page: pageNumber,
        limit: limitNumber,
        totalPages: Math.ceil(total / limitNumber)
      },
      data: products
    });
  } catch (error) {
    return next(error);
  }
};

// GET /api/products/:id - get one product
export const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid product ID format.' });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    return res.status(200).json({
      success: true,
      message: 'Product retrieved successfully.',
      data: product
    });
  } catch (error) {
    return next(error);
  }
};

// PUT /api/products/:id - update a product
export const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid product ID format.' });
    }

    const allowedFields = ['name', 'category', 'price', 'stock', 'description'];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ success: false, message: 'Provide at least one valid field to update.' });
    }

    const product = await Product.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true
    });

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    return res.status(200).json({
      success: true,
      message: 'Product updated successfully.',
      data: product
    });
  } catch (error) {
    return next(error);
  }
};

// DELETE /api/products/:id - delete a product
export const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid product ID format.' });
    }

    const product = await Product.findByIdAndDelete(id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    return res.status(200).json({
      success: true,
      message: 'Product deleted successfully.',
      data: product
    });
  } catch (error) {
    return next(error);
  }
};

// GET /api/products/stats/summary - simple inventory summary
export const getProductStatistics = async (req, res, next) => {
  try {
    const [totalProducts, stockSummary] = await Promise.all([
      Product.countDocuments(),
      Product.aggregate([
        {
          $group: {
            _id: null,
            totalStock: { $sum: '$stock' },
            totalInventoryValue: { $sum: { $multiply: ['$price', '$stock'] } },
            outOfStock: { $sum: { $cond: [{ $eq: ['$stock', 0] }, 1, 0] } }
          }
        }
      ])
    ]);

    const summary = stockSummary[0] ?? {
      totalStock: 0,
      totalInventoryValue: 0,
      outOfStock: 0
    };

    return res.status(200).json({
      success: true,
      message: 'Product statistics retrieved successfully.',
      data: {
        totalProducts,
        totalStock: summary.totalStock,
        totalInventoryValue: summary.totalInventoryValue,
        outOfStock: summary.outOfStock
      }
    });
  } catch (error) {
    return next(error);
  }
};

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
