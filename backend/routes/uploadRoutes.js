
const express = require('express')
const router = express.Router()

const { protect, adminOnly } = require('../middleware/authMiddleware')
const upload = require('../middleware/uploadMiddleware')

const {
  uploadProductMedia,
} = require('../controllers/uploadController')

// Admin-only product media upload
router.post(
  '/product-media',
  protect,
  adminOnly,
  upload.fields([
    { name: 'images', maxCount: 8 },
    { name: 'model', maxCount: 1 },
  ]),
  uploadProductMedia
)

module.exports = router
