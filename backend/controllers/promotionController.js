
const Promotion = require('../models/Promotion')

// @desc    Get all promotions
// @route   GET /api/promotions
// @access  Admin
const getPromotions = async (req, res) => {
  try {
    const promotions = await Promotion.find().sort({ createdAt: -1 })

    return res.status(200).json({
      success: true,
      count: promotions.length,
      promotions,
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve promotions.',
    })
  }
}

// @desc    Validate a promotion code
// @route   POST /api/promotions/validate
// @access  Private
const validatePromotion = async (req, res) => {
  try {
    const { code, subtotal } = req.body

    if (!code || typeof code !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Please enter a promotion code.',
      })
    }

    const orderSubtotal = Number(subtotal)

    if (
      !Number.isFinite(orderSubtotal) ||
      orderSubtotal <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order subtotal.',
      })
    }

    const normalizedCode = code.trim().toUpperCase()

    const promotion = await Promotion.findOne({
      code: normalizedCode,
      isActive: true,
      expiryDate: { $gt: new Date() },
      $or: [
        { usageLimit: null },
        {
          $expr: {
            $lt: ['$usageCount', '$usageLimit'],
          },
        },
      ],
    })

    if (!promotion) {
      return res.status(400).json({
        success: false,
        message: 'This promotion code is invalid, expired, inactive, or has reached its usage limit.',
      })
    }

    if (orderSubtotal < promotion.minimumOrderAmount) {
      return res.status(400).json({
        success: false,
        message: `This promotion requires a minimum order of R ${promotion.minimumOrderAmount.toFixed(2)}.`,
      })
    }

    let discountAmount

    if (promotion.discountType === 'percentage') {
      discountAmount = orderSubtotal * (
        promotion.discountValue / 100
      )
    } else {
      discountAmount = promotion.discountValue
    }

    discountAmount = Math.min(
      orderSubtotal,
      Math.round(discountAmount * 100) / 100
    )

    return res.status(200).json({
      success: true,
      message: 'Promotion applied successfully.',
      promotion: {
        code: promotion.code,
        discountType: promotion.discountType,
        discountValue: promotion.discountValue,
      },
      subtotal: orderSubtotal,
      discountAmount,
      totalAfterDiscount: Math.max(
        0,
        orderSubtotal - discountAmount
      ),
    })
  } catch (error) {
    console.error('Validate promotion error:', error)

    return res.status(500).json({
      success: false,
      message: 'Failed to validate promotion.',
    })
  }
}

// @desc    Create a promotion
// @route   POST /api/promotions
// @access  Admin
const createPromotion = async (req, res) => {
  try {
    const {
      code,
      discountType,
      discountValue,
      minimumOrderAmount,
      expiryDate,
      usageLimit,
    } = req.body

    if (
      !code ||
      !discountType ||
      discountValue === undefined ||
      !expiryDate
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required promotion fields.',
      })
    }

    const normalizedCode = code.trim().toUpperCase()
    const value = Number(discountValue)
    const minimum = Number(minimumOrderAmount || 0)
    const expiry = new Date(expiryDate)

    if (!/^[A-Z0-9_-]{3,20}$/.test(normalizedCode)) {
      return res.status(400).json({
        success: false,
        message: 'Code must contain 3–20 letters, numbers, hyphens or underscores.',
      })
    }

    if (!['percentage', 'fixed'].includes(discountType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid discount type.',
      })
    }

    if (!Number.isFinite(value) || value <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Discount value must be greater than zero.',
      })
    }

    if (discountType === 'percentage' && value > 100) {
      return res.status(400).json({
        success: false,
        message: 'Percentage discount cannot exceed 100%.',
      })
    }

    if (!Number.isFinite(minimum) || minimum < 0) {
      return res.status(400).json({
        success: false,
        message: 'Minimum order amount cannot be negative.',
      })
    }

    if (Number.isNaN(expiry.getTime()) || expiry <= new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Expiry date must be in the future.',
      })
    }

    let parsedUsageLimit = null

    if (
      usageLimit !== undefined &&
      usageLimit !== null &&
      usageLimit !== ''
    ) {
      parsedUsageLimit = Number(usageLimit)

      if (
        !Number.isInteger(parsedUsageLimit) ||
        parsedUsageLimit < 1
      ) {
        return res.status(400).json({
          success: false,
          message: 'Usage limit must be a whole number greater than zero.',
        })
      }
    }

    const existingPromotion = await Promotion.findOne({
      code: normalizedCode,
    })

    if (existingPromotion) {
      return res.status(409).json({
        success: false,
        message: 'A promotion with this code already exists.',
      })
    }

    const promotion = await Promotion.create({
      code: normalizedCode,
      discountType,
      discountValue: value,
      minimumOrderAmount: minimum,
      expiryDate: expiry,
      usageLimit: parsedUsageLimit,
    })

    return res.status(201).json({
      success: true,
      message: 'Promotion created successfully.',
      promotion,
    })
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'A promotion with this code already exists.',
      })
    }

    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to create promotion.',
    })
  }
}

// @desc    Update a promotion
// @route   PUT /api/promotions/:id
// @access  Admin
const updatePromotion = async (req, res) => {
  try {
    const promotion = await Promotion.findById(req.params.id)

    if (!promotion) {
      return res.status(404).json({
        success: false,
        message: 'Promotion not found.',
      })
    }

    const {
      code,
      discountType,
      discountValue,
      minimumOrderAmount,
      expiryDate,
      usageLimit,
      isActive,
    } = req.body

    if (code !== undefined) {
      const normalizedCode = String(code).trim().toUpperCase()

      if (!/^[A-Z0-9_-]{3,20}$/.test(normalizedCode)) {
        return res.status(400).json({
          success: false,
          message: 'Code must contain 3–20 letters, numbers, hyphens or underscores.',
        })
      }

      const existingPromotion = await Promotion.findOne({
        code: normalizedCode,
        _id: { $ne: promotion._id },
      })

      if (existingPromotion) {
        return res.status(409).json({
          success: false,
          message: 'A promotion with this code already exists.',
        })
      }

      promotion.code = normalizedCode
    }

    if (discountType !== undefined) {
      if (!['percentage', 'fixed'].includes(discountType)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid discount type.',
        })
      }

      promotion.discountType = discountType
    }

    if (discountValue !== undefined) {
      const value = Number(discountValue)

      if (!Number.isFinite(value) || value <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Discount value must be greater than zero.',
        })
      }

      promotion.discountValue = value
    }

    if (
      promotion.discountType === 'percentage' &&
      promotion.discountValue > 100
    ) {
      return res.status(400).json({
        success: false,
        message: 'Percentage discount cannot exceed 100%.',
      })
    }

    if (minimumOrderAmount !== undefined) {
      const minimum = Number(minimumOrderAmount)

      if (!Number.isFinite(minimum) || minimum < 0) {
        return res.status(400).json({
          success: false,
          message: 'Minimum order amount cannot be negative.',
        })
      }

      promotion.minimumOrderAmount = minimum
    }

    if (expiryDate !== undefined) {
      const expiry = new Date(expiryDate)

      if (Number.isNaN(expiry.getTime())) {
        return res.status(400).json({
          success: false,
          message: 'Please provide a valid expiry date.',
        })
      }

      promotion.expiryDate = expiry
    }

    if (usageLimit !== undefined) {
      if (usageLimit === null || usageLimit === '') {
        promotion.usageLimit = null
      } else {
        const limit = Number(usageLimit)

        if (!Number.isInteger(limit) || limit < 1) {
          return res.status(400).json({
            success: false,
            message: 'Usage limit must be a whole number greater than zero.',
          })
        }

        if (limit < promotion.usageCount) {
          return res.status(400).json({
            success: false,
            message: 'Usage limit cannot be lower than the current usage count.',
          })
        }

        promotion.usageLimit = limit
      }
    }

    if (isActive !== undefined) {
      if (typeof isActive !== 'boolean') {
        return res.status(400).json({
          success: false,
          message: 'isActive must be true or false.',
        })
      }

      promotion.isActive = isActive
    }

    await promotion.save()

    return res.status(200).json({
      success: true,
      message: 'Promotion updated successfully.',
      promotion,
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to update promotion.',
    })
  }
}

// @desc    Deactivate a promotion
// @route   DELETE /api/promotions/:id
// @access  Admin
const deletePromotion = async (req, res) => {
  try {
    const promotion = await Promotion.findById(req.params.id)

    if (!promotion) {
      return res.status(404).json({
        success: false,
        message: 'Promotion not found.',
      })
    }

    promotion.isActive = false
    await promotion.save()

    return res.status(200).json({
      success: true,
      message: 'Promotion deactivated successfully.',
      promotion,
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to deactivate promotion.',
    })
  }
}

module.exports = {
  getPromotions,
  validatePromotion,
  createPromotion,
  updatePromotion,
  deletePromotion,
}
