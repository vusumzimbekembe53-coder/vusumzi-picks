
require('dotenv').config()

const mongoose = require('mongoose')
const connectDB = require('../config/db')
const User = require('../models/User')

const promoteAdmin = async () => {
  try {
    const email = process.argv[2]?.toLowerCase().trim()

    if (!email) {
      throw new Error('Please provide the account email.')
    }

    await connectDB()

    const user = await User.findOneAndUpdate(
      { email },
      { role: 'admin' },
      { returnDocument: 'after', runValidators: true }
    )

    if (!user) {
      throw new Error(`No account found with email: ${email}`)
    }

    console.log('-----------------------------------')
    console.log('ADMIN ACCOUNT UPDATED')
    console.log(`Name: ${user.firstName} ${user.lastName}`)
    console.log(`Email: ${user.email}`)
    console.log(`Role: ${user.role}`)
    console.log('-----------------------------------')
  } catch (error) {
    console.error('Admin promotion failed:', error.message)
    process.exitCode = 1
  } finally {
    await mongoose.disconnect()
  }
}

promoteAdmin()
