
const express = require('express')
const router = express.Router()

const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getAllProductsAdmin,
} = require('../controllers/productController')

const {
  protect,
  adminOnly,
} = require('../middleware/authMiddleware')

// Public routes
router.get('/', getProducts)
router.get('/:id', getProductById)
router.get('/admin/all', protect, adminOnly, getAllProductsAdmin)
router.delete('/:id', protect, adminOnly, deleteProduct)

// Admin routes
router.post('/', protect, adminOnly, createProduct)
router.put('/:id', protect, adminOnly, updateProduct)

module.exports = router
