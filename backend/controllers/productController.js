
const Product = require('../models/Product')

// @desc    Get all active products
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res) => {
  try {
    const products = await Product.find({ isActive: true })
      .sort({ createdAt: -1 })

    return res.status(200).json({
      success: true,
      count: products.length,
      products,
    })
  } catch (error) {
    console.error('Get products error:', error)

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve products',
    })
  }
}

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res) => {
  try {
    const product = await Product.findOne({
      _id: req.params.id,
      isActive: true,
    })

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      })
    }

    return res.status(200).json({
      success: true,
      product,
    })
  } catch (error) {
    console.error('Get product error:', error)

    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID',
      })
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve product',
    })
  }
}

// @desc    Get all products for admin
// @route   GET /api/products/admin/all
// @access  Admin
const getAllProductsAdmin = async (req, res) => {
  try {
    const products = await Product.find()
      .sort({ createdAt: -1 })

    return res.status(200).json({
      success: true,
      count: products.length,
      products,
    })
  } catch (error) {
    console.error('Get admin products error:', error)

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve products',
    })
  }
}

 // @desc    Create a new product
 // @route   POST /api/products
 // @access  Admin
const createProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      category,
      model,
      images,
      features,
      stock,
    } = req.body

    // Validate required fields
    if (!name || !description || price === undefined || !category) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, description, price and category',
      })
    }

    const product = await Product.create({
      name,
      description,
      price,
      category,
      model,
      images,
      features,
      stock,
    })

    return res.status(201).json({
      success: true,
      message: 'Product created successfully',
      product,
    })
  } catch (error) {
    console.error('Create product error:', error)

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: error.message,
      })
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to create product',
    })
  }
}


 // @desc    Update a product
 // @route   PUT /api/products/:id
 // @access  Admin
const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      })
    }

    const allowedFields = [
      'name',
      'description',
      'price',
      'category',
      'model',
      'images',
      'features',
      'stock',
      'isActive',
    ]

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        product[field] = req.body[field]
      }
    })

    const updatedProduct = await product.save()

    return res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      product: updatedProduct,
    })
  } catch (error) {
    console.error('Update product error:', error)

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: error.message,
      })
    }

    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID',
      })
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to update product',
    })
  }
}


 // @desc    Delete a product
 // @route   DELETE /api/products/:id
 // @access  Admin
// @desc    Deactivate a product
// @route   DELETE /api/products/:id
// @access  Admin
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      })
    }

    product.isActive = false
    await product.save()

    return res.status(200).json({
      success: true,
      message: 'Product deactivated successfully',
    })
  } catch (error) {
    console.error('Delete product error:', error)

    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID',
      })
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to deactivate product',
    })
  }
}




module.exports = {
  getProducts,
  getAllProductsAdmin,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
}