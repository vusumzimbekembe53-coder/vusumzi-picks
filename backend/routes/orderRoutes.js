
const express = require('express')
const router = express.Router()

const {
  createOrder,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
  verifyEFTPayment,
} = require('../controllers/orderController')

const {
  protect,
  adminOnly,
} = require('../middleware/authMiddleware')

// Customer routes
router.post('/', protect, createOrder)
router.get('/myorders', protect, getMyOrders)

// Admin routes
router.get('/', protect, adminOnly, getAllOrders)
router.put('/:id/status', protect, adminOnly, updateOrderStatus)
// Admin EFT payment verification
router.put(
  '/:id/verify-payment',
  protect,
  adminOnly,
  verifyEFTPayment
)

module.exports = router
