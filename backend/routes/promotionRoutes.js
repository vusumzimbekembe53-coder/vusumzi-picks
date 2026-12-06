
const express = require('express')
const router = express.Router()

const {
  getPromotions,
  validatePromotion,
  createPromotion,
  updatePromotion,
  deletePromotion,
} = require('../controllers/promotionController')

const {
  protect,
  adminOnly,
} = require('../middleware/authMiddleware')

// Customers can validate a promotion.
router.post('/validate', protect, validatePromotion)

// Admin-only promotion management.
router.use(protect, adminOnly)

router.get('/', getPromotions)
router.post('/', createPromotion)
router.put('/:id', updatePromotion)
router.delete('/:id', deletePromotion)

module.exports = router
