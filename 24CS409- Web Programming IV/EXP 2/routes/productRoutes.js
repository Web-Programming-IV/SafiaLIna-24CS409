const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');

const router = express.Router();
const allowedFields = new Set([
  'name',
  'description',
  'price',
  'category',
  'imageUrl',
  'orderingMode',
  'availability',
]);

const validateProductBody = (body, res) => {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    res.status(400).json({ success: false, message: 'Request body must be a JSON object' });
    return false;
  }

  const fields = Object.keys(body);
  const unsupportedFields = fields.filter((field) => !allowedFields.has(field));
  if (unsupportedFields.length > 0) {
    res.status(400).json({
      success: false,
      message: `Unsupported product field(s): ${unsupportedFields.join(', ')}`,
    });
    return false;
  }

  if (fields.length === 0) {
    res.status(400).json({ success: false, message: 'Provide at least one product field' });
    return false;
  }

  for (const field of fields) {
    const value = body[field];
    if (['name', 'description', 'category', 'imageUrl', 'orderingMode'].includes(field)) {
      if (typeof value !== 'string') {
        res.status(400).json({ success: false, message: `${field} must be a string` });
        return false;
      }
    } else if (field === 'price' && (typeof value !== 'number' || !Number.isFinite(value))) {
      res.status(400).json({ success: false, message: 'price must be a finite number' });
      return false;
    } else if (field === 'availability' && typeof value !== 'boolean') {
      res.status(400).json({ success: false, message: 'availability must be a boolean' });
      return false;
    }
  }

  return true;
};

const findProductById = async (id, res) => {
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ success: false, message: 'Product ID must be a valid MongoDB ObjectId' });
    return null;
  }

  const product = await Product.findById(id);
  if (!product) {
    res.status(404).json({ success: false, message: 'Product not found' });
    return null;
  }
  return product;
};

// @desc    Get all products from the UniKart database
// @route   GET /api/products
router.get('/', async (req, res, next) => {
  try {
    const products = await Product.find().sort({ createdAt: 1 });
    res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Get one product
// @route   GET /api/products/:id
router.get('/:id', async (req, res, next) => {
  try {
    const product = await findProductById(req.params.id, res);
    if (product) res.status(200).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
});

// @desc    Add a product
// @route   POST /api/products
router.post('/', async (req, res, next) => {
  if (!validateProductBody(req.body, res)) return;

  try {
    const product = await Product.create(req.body);
    res.status(201).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
});

// @desc    Update a product
// @route   PUT /api/products/:id
router.put('/:id', async (req, res, next) => {
  if (!validateProductBody(req.body, res)) return;

  try {
    const product = await findProductById(req.params.id, res);
    if (!product) return;

    Object.assign(product, req.body);
    const updatedProduct = await product.save();
    res.status(200).json({ success: true, data: updatedProduct });
  } catch (error) {
    next(error);
  }
});

// @desc    Delete a product
// @route   DELETE /api/products/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const product = await findProductById(req.params.id, res);
    if (!product) return;

    await product.deleteOne();
    res.status(200).json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
