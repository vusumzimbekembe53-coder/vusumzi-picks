
require('dotenv').config()

const express = require('express')
const cors = require('cors')
const connectDB = require('./config/db')
const authRoutes = require('./routes/authRoutes')
const productRoutes = require('./routes/productRoutes')
const orderRoutes = require('./routes/orderRoutes')
const adminRoutes = require('./routes/adminRoutes')
const uploadRoutes = require('./routes/uploadRoutes')
const promotionRoutes = require('./routes/promotionRoutes')

// Check required environment variables
if (!process.env.MONGO_URI) {
  console.error('ERROR: MONGO_URI is missing from your .env file.')
  process.exit(1)
}

if (!process.env.JWT_SECRET) {
  console.error('ERROR: JWT_SECRET is missing from your .env file.')
  process.exit(1)
}

const app = express()

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}))

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Vusumzipicks API is running',
  })
})

// Authentication routes
app.use('/api/auth', authRoutes)

// Product routes
app.use('/api/products', productRoutes)

// Order routes
app.use('/api/orders', orderRoutes)

// Admin routes
app.use('/api/admin', adminRoutes)

// Upload routes
app.use('/api/uploads', uploadRoutes)

// Promotion routes
app.use('/api/promotions', promotionRoutes)

// Start server after connecting to MongoDB
const startServer = async () => {
  try {
    console.log('Connecting to MongoDB...')

    await connectDB()

    const PORT = process.env.PORT || 5000

    app.listen(PORT, () => {
      console.log('-----------------------------------')
      console.log('VUSUMZIPICKS BACKEND')
      console.log('-----------------------------------')
      console.log(`Server running on port ${PORT}`)
      console.log(`API: http://localhost:${PORT}/api`)
      console.log(`Health: http://localhost:${PORT}/api/health`)
      console.log(`Register: http://localhost:${PORT}/api/auth/register`)
      console.log(`Promotions: http://localhost:${PORT}/api/promotions`)
      console.log('MongoDB connection established')
      console.log('-----------------------------------')
    })
  } catch (error) {
    console.error('Backend startup failed:', error.message)
    process.exit(1)
  }
}

startServer()
