
const express = require('express')
const router = express.Router()

const {
  getDashboardStats,
  getAllCustomers,
  getCustomerById,
  updateCustomerStatus,
} = require('../controllers/adminController')

const {
  protect,
  adminOnly,
} = require('../middleware/authMiddleware')

router.use(protect, adminOnly)

// Dashboard
router.get('/dashboard', getDashboardStats)

// Customer management
router.get('/customers', getAllCustomers)
router.get('/customers/:id', getCustomerById)
router.put('/customers/:id/status', updateCustomerStatus)

module.exports = router
