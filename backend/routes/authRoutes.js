
const express = require('express')
const router = express.Router()

const {
  registerUser,
  loginUser,
  getMe,
  updateMe,
} = require('../controllers/authController')

const {
  protect,
  adminOnly,
} = require('../middleware/authMiddleware')

// Customer authentication
router.post('/register', registerUser)
router.post('/login', loginUser)

// Protected customer profile
router.get('/me', protect, getMe)
router.put('/me', protect, updateMe)

// Temporary admin access test
router.get('/admin-test', protect, adminOnly, (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome, administrator!',
  })
})

module.exports = router
