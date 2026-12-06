
const User = require('../models/User')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

const { sendEmail } = require('../utils/emailService')

const {
  customerWelcomeEmail,
} = require('../utils/emailTemplates')

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  )
}

// Return safe customer profile
const formatUser = (user) => ({
  id: user._id,
  firstName: user.firstName,
  lastName: user.lastName,
  email: user.email,
  phone: user.phone,
  address: user.address || '',
  city: user.city || '',
  province: user.province || '',
  postalCode: user.postalCode || '',
  role: user.role,
})

// @desc    Register a new customer
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      phone,
      password,
    } = req.body

    if (!firstName || !lastName || !email || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields',
      })
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters long',
      })
    }

    const existingUser = await User.findOne({
      email: email.toLowerCase().trim(),
    })

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists',
      })
    }

    const hashedPassword = await bcrypt.hash(password, 12)

    const user = await User.create({
      firstName,
      lastName,
      email,
      phone,
      password: hashedPassword,
      role: 'customer',
    })

    const token = generateToken(user._id)

    const emailResult = await sendEmail({
      to: user.email,
      subject: 'Welcome to Vusumzipicks!',
      html: customerWelcomeEmail(user),
    })

    if (!emailResult.success) {
      console.error('Welcome email failed to send.')
    }

    return res.status(201).json({
      success: true,
      message: 'Account created successfully',
      token,
      user: formatUser(user),
    })

  } catch (error) {
    console.error('Registration error:', error)

    return res.status(500).json({
      success: false,
      message: 'Server error during registration',
    })
  }
}

// @desc    Login customer
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password',
      })
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select('+password')

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      })
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account is currently inactive',
      })
    }

    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.password
    )

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      })
    }

    const token = generateToken(user._id)

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: formatUser(user),
    })

  } catch (error) {
    console.error('Login error:', error)

    return res.status(500).json({
      success: false,
      message: 'Server error during login',
    })
  }
}

// @desc    Get logged-in customer profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      user: formatUser(req.user),
    })

  } catch (error) {
    console.error('Get profile error:', error)

    return res.status(500).json({
      success: false,
      message: 'Could not retrieve customer profile',
    })
  }
}

// @desc    Update logged-in customer profile
// @route   PUT /api/auth/me
// @access  Private
const updateMe = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      phone,
      address,
      city,
      province,
      postalCode,
    } = req.body

    // Validate required profile fields
    if (
      !firstName?.trim() ||
      !lastName?.trim() ||
      !email?.trim() ||
      !phone?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'First name, last name, email and phone are required.',
      })
    }

    const normalizedEmail = email.trim().toLowerCase()

    // Check whether another customer uses this email
    const existingUser = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: req.user._id },
    })

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'This email address is already registered.',
      })
    }

    const user = await User.findById(req.user._id)

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Customer account not found.',
      })
    }

    // Update permitted profile fields only
    user.firstName = firstName.trim()
    user.lastName = lastName.trim()
    user.email = normalizedEmail
    user.phone = phone.trim()

    // Update delivery address
    user.address = address?.trim() || ''
    user.city = city?.trim() || ''
    user.province = province?.trim() || ''
    user.postalCode = postalCode?.trim() || ''

    await user.save()

    return res.status(200).json({
      success: true,
      message: 'Your account has been updated successfully.',
      user: formatUser(user),
    })

  } catch (error) {
    console.error('Update profile error:', error)

    return res.status(500).json({
      success: false,
      message: 'Could not update your account.',
    })
  }
}

module.exports = {
  registerUser,
  loginUser,
  getMe,
  updateMe,
}
