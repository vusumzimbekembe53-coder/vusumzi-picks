
const mongoose = require('mongoose')
const Order = require('../models/Order')
const Product = require('../models/Product')
const Promotion = require('../models/Promotion')
const crypto = require('crypto')
const { sendEmail } = require('../utils/emailService')

const {
  customerOrderEmail,
  adminOrderEmail,
  customerPaymentConfirmationEmail,
} = require('../utils/emailTemplates')

// @desc    Create a new order
// @route   POST /api/orders
// @access  Private
const createOrder = async (req, res) => {
  const session = await mongoose.startSession()

  try {
    const {
      orderItems,
      shippingAddress,
      paymentMethod,
      promotionCode,
    } = req.body

    if (!Array.isArray(orderItems) || orderItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Your cart is empty.',
      })
    }

    if (!shippingAddress || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: 'Shipping address and payment method are required.',
      })
    }

    if (!['eft', 'cash-on-delivery'].includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or currently unsupported payment method.',
      })
    }

    const normalizedCode = typeof promotionCode === 'string'
      ? promotionCode.trim().toUpperCase()
      : ''

    const paymentReference = paymentMethod === 'eft'
      ? `VPK-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`
      : undefined

    let createdOrder

    await session.withTransaction(async () => {
      let itemsPrice = 0
      const validatedOrderItems = []

      // Validate products and deduct stock.
      for (const item of orderItems) {
        const quantity = Number(item.quantity)

        if (!Number.isInteger(quantity) || quantity < 1) {
          const error = new Error('Invalid product quantity.')
          error.statusCode = 400
          throw error
        }

        const product = await Product.findById(item.product)
          .session(session)

        if (!product || !product.isActive) {
          const error = new Error(
            `Product not found: ${item.product}`
          )
          error.statusCode = 404
          throw error
        }

        const stockUpdate = await Product.updateOne(
          {
            _id: product._id,
            isActive: true,
            stock: { $gte: quantity },
          },
          {
            $inc: { stock: -quantity },
          },
          { session }
        )

        if (stockUpdate.modifiedCount !== 1) {
          const error = new Error(
            `${product.name} does not have enough stock.`
          )
          error.statusCode = 400
          throw error
        }

        itemsPrice += product.price * quantity

        validatedOrderItems.push({
          product: product._id,
          name: product.name,
          price: product.price,
          quantity,
          image: product.images[0] || '',
          fabricColor: product.category === 'sofa'
            ? item.fabricColor || ''
            : '',
          feetColor: product.category === 'sofa'
            ? item.feetColor || ''
            : '',
        })
      }

      // Validate and calculate the promotion on the server.
      let promotion = null
      let discountAmount = 0

      if (normalizedCode) {
        const now = new Date()

        promotion = await Promotion.findOne({
          code: normalizedCode,
          isActive: true,
          expiryDate: { $gt: now },
          $or: [
            { usageLimit: null },
            {
              $expr: {
                $lt: ['$usageCount', '$usageLimit'],
              },
            },
          ],
        }).session(session)

        if (!promotion) {
          const error = new Error(
            'This promotion code is invalid, expired, inactive, or has reached its usage limit.'
          )
          error.statusCode = 400
          throw error
        }

        if (itemsPrice < promotion.minimumOrderAmount) {
          const error = new Error(
            `This promotion requires a minimum order of R ${promotion.minimumOrderAmount.toFixed(2)}.`
          )
          error.statusCode = 400
          throw error
        }

        if (promotion.discountType === 'percentage') {
          discountAmount = itemsPrice * (
            promotion.discountValue / 100
          )
        } else {
          discountAmount = promotion.discountValue
        }

        // Never allow a discount greater than the order subtotal.
        discountAmount = Math.min(
          itemsPrice,
          Math.round(discountAmount * 100) / 100
        )

        // Atomically reserve one use of the promotion.
        // The transaction rolls this back if order creation fails.
        const promotionUpdate = await Promotion.updateOne(
          {
            _id: promotion._id,
            isActive: true,
            expiryDate: { $gt: now },
            usageCount: promotion.usageCount,
            $or: [
              { usageLimit: null },
              {
                $expr: {
                  $lt: ['$usageCount', '$usageLimit'],
                },
              },
            ],
          },
          {
            $inc: { usageCount: 1 },
          },
          { session }
        )

        if (promotionUpdate.modifiedCount !== 1) {
          const error = new Error(
            'This promotion has just reached its usage limit. Please try another code.'
          )
          error.statusCode = 400
          throw error
        }
      }

      const shippingPrice = 0
      const totalPrice = Math.max(
        0,
        itemsPrice - discountAmount + shippingPrice
      )

      const orderData = {
        user: req.user._id,
        orderItems: validatedOrderItems,
        shippingAddress,
        paymentMethod,
        itemsPrice,
        shippingPrice,
        totalPrice,
        promotion: promotion ? promotion._id : null,
        promotionCode: promotion ? promotion.code : '',
        discountAmount,
      }

      if (paymentReference) {
        orderData.paymentReference = paymentReference
      }

      const orders = await Order.create(
        [orderData],
        { session }
      )

      createdOrder = orders[0]
    })

    // Send customer order confirmation.
    try {
      const customerEmailResult = await sendEmail({
        to: req.user.email,
        subject: `Vusumzipicks - Order Confirmation #${createdOrder._id}`,
        html: customerOrderEmail(createdOrder, req.user),
      })

      if (customerEmailResult.success) {
        console.log(
          'Customer confirmation email accepted:',
          customerEmailResult.messageId
        )
      } else {
        console.error(
          'Customer confirmation email failed:',
          customerEmailResult.error
        )
      }
    } catch (emailError) {
      console.error(
        'Customer confirmation email error:',
        emailError.message
      )
    }

    // Send admin new-order notification.
    if (process.env.ADMIN_EMAIL) {
      try {
        const adminEmailResult = await sendEmail({
          to: process.env.ADMIN_EMAIL,
          subject: `New Vusumzipicks Order #${createdOrder._id}`,
          html: adminOrderEmail(createdOrder, req.user),
        })

        if (adminEmailResult.success) {
          console.log(
            'Admin notification email accepted:',
            adminEmailResult.messageId
          )
        } else {
          console.error(
            'Admin notification email failed:',
            adminEmailResult.error
          )
        }
      } catch (emailError) {
        console.error(
          'Admin confirmation email error:',
          emailError.message
        )
      }
    } else {
      console.error('ADMIN_EMAIL is not configured.')
    }

    return res.status(201).json({
      success: true,
      message: 'Order placed successfully.',
      order: createdOrder,
    })

  } catch (error) {
    console.error('Create order error:', error)

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : 'Failed to create order.',
    })

  } finally {
    await session.endSession()
  }
}

// @desc    Get logged-in customer's orders
// @route   GET /api/orders/myorders
// @access  Private
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user._id,
    }).sort({ createdAt: -1 })

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    })
  } catch (error) {
    console.error('Get customer orders error:', error)

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve your orders.',
    })
  }
}

// @desc    Get all orders
// @route   GET /api/orders
// @access  Admin
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('user', 'firstName lastName email phone')
      .sort({ createdAt: -1 })

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    })
  } catch (error) {
    console.error('Get all orders error:', error)

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve orders.',
    })
  }
}

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Admin
const updateOrderStatus = async (req, res) => {
  try {
    const { orderStatus } = req.body

    const allowedStatuses = [
      'pending',
      'processing',
      'shipped',
      'delivered',
      'cancelled',
    ]

    if (!allowedStatuses.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order status.',
      })
    }

    const order = await Order.findById(req.params.id)

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      })
    }

    order.orderStatus = orderStatus

    await order.save()

    return res.status(200).json({
      success: true,
      message: 'Order status updated successfully.',
      order,
    })
  } catch (error) {
    console.error('Update order status error:', error)

    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID.',
      })
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to update order status.',
    })
  }
}

// @desc    Verify EFT payment
// @route   PUT /api/orders/:id/verify-payment
// @access  Admin
const verifyEFTPayment = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'firstName lastName email')

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      })
    }

    if (order.paymentMethod !== 'eft') {
      return res.status(400).json({
        success: false,
        message: 'This order does not use EFT payment.',
      })
    }

    if (order.paymentStatus === 'paid') {
      return res.status(400).json({
        success: false,
        message: 'Payment has already been verified.',
      })
    }

    if (order.paymentStatus !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Only pending payments can be verified.',
      })
    }

    order.paymentStatus = 'paid'
    order.paymentVerifiedAt = new Date()
    order.paymentVerifiedBy = req.user._id

    await order.save()

    try {
      const emailResult = await sendEmail({
        to: order.user.email,
        subject: `Vusumzipicks - Payment confirmed for order #${order._id}`,
        html: customerPaymentConfirmationEmail(order, order.user),
      })

      if (!emailResult.success) {
        console.error('Payment confirmation email failed.')
      }
    } catch (emailError) {
      console.error(
        'Payment confirmation email error:',
        emailError.message
      )
    }

    return res.status(200).json({
      success: true,
      message: 'Payment verified successfully.',
      order,
    })
  } catch (error) {
    console.error('Verify EFT payment error:', error)

    return res.status(500).json({
      success: false,
      message: 'Failed to verify payment.',
    })
  }
}

module.exports = {
  createOrder,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
  verifyEFTPayment,
}
