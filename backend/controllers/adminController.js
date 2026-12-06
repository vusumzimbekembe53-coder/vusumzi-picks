
const Order = require('../models/Order')
const Product = require('../models/Product')
const User = require('../models/User')

// @desc Get admin dashboard statistics
// @route GET /api/admin/dashboard
// @access Admin
const getDashboardStats = async (req, res) => {
  try {
    const [
      totalOrders,
      totalCustomers,
      totalProducts,
      lowStockProducts,
      pendingPayments,
      paidRevenue,
      recentOrders,
    ] = await Promise.all([
      Order.countDocuments(),
      User.countDocuments({ role: 'customer' }),
      Product.countDocuments(),
      Product.countDocuments({
        isActive: true,
        stock: { $lte: 5 },
      }),
      Order.countDocuments({ paymentStatus: 'pending' }),
      Order.aggregate([
        {
          $match: {
            paymentStatus: 'paid',
            orderStatus: { $ne: 'cancelled' },
          },
        },
        {
          $group: {
            _id: null,
            revenue: { $sum: '$totalPrice' },
          },
        },
      ]),
      Order.find()
        .populate('user', 'firstName lastName email')
        .sort({ createdAt: -1 })
        .limit(5),
    ])

    return res.status(200).json({
      success: true,
      stats: {
        totalOrders,
        totalCustomers,
        totalProducts,
        lowStockProducts,
        pendingPayments,
        paidRevenue: paidRevenue[0]?.revenue || 0,
      },
      recentOrders,
    })
  } catch (error) {
    console.error('Admin dashboard error:', error)

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve dashboard statistics.',
    })
  }
}

// @desc Get all customers
// @route GET /api/admin/customers
// @access Admin
const getAllCustomers = async (req, res) => {
  try {
    const search = req.query.search?.trim() || ''

    const searchFilter = search
      ? {
          $or: [
            { firstName: { $regex: search, $options: 'i' } },
            { lastName: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } },
          ],
        }
      : {}

    const customers = await User.find({
      ...searchFilter,
      role: 'customer',
    })
      .select('-password')
      .sort({ createdAt: -1 })
      .lean()

    const customerIds = customers.map((customer) => customer._id)

    const orderStats = await Order.aggregate([
      {
        $match: {
          user: { $in: customerIds },
        },
      },
      {
        $group: {
          _id: '$user',
          totalOrders: { $sum: 1 },
          totalSpent: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ['$paymentStatus', 'paid'] },
                    { $ne: ['$orderStatus', 'cancelled'] },
                  ],
                },
                '$totalPrice',
                0,
              ],
            },
          },
        },
      },
    ])

    const statsMap = new Map(
      orderStats.map((stat) => [
        stat._id.toString(),
        stat,
      ])
    )

    const customersWithStats = customers.map((customer) => {
      const stats = statsMap.get(customer._id.toString())

      return {
        ...customer,
        totalOrders: stats?.totalOrders || 0,
        totalSpent: stats?.totalSpent || 0,
      }
    })

    return res.status(200).json({
      success: true,
      count: customersWithStats.length,
      customers: customersWithStats,
    })
  } catch (error) {
    console.error('Get all customers error:', error)

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve customers.',
    })
  }
}

// @desc Get one customer's details and order history
// @route GET /api/admin/customers/:id
// @access Admin
const getCustomerById = async (req, res) => {
  try {
    const customer = await User.findOne({
      _id: req.params.id,
      role: 'customer',
    }).select('-password')

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found.',
      })
    }

    const orders = await Order.find({
      user: customer._id,
    }).sort({ createdAt: -1 })

    const paidOrders = orders.filter(
      (order) =>
        order.paymentStatus === 'paid' &&
        order.orderStatus !== 'cancelled'
    )

    const totalSpent = paidOrders.reduce(
      (total, order) => total + order.totalPrice,
      0
    )

    return res.status(200).json({
      success: true,
      customer,
      orders,
      stats: {
        totalOrders: orders.length,
        totalSpent,
      },
    })
  } catch (error) {
    console.error('Get customer details error:', error)

    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid customer ID.',
      })
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve customer details.',
    })
  }
}

// @desc Activate or deactivate a customer account
// @route PUT /api/admin/customers/:id/status
// @access Admin
const updateCustomerStatus = async (req, res) => {
  try {
    const { isActive } = req.body

    if (typeof isActive !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid account status.',
      })
    }

    const customer = await User.findOne({
      _id: req.params.id,
      role: 'customer',
    }).select('-password')

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found.',
      })
    }

    customer.isActive = isActive
    await customer.save()

    return res.status(200).json({
      success: true,
      message: isActive
        ? 'Customer account activated successfully.'
        : 'Customer account deactivated successfully.',
      customer,
    })
  } catch (error) {
    console.error('Update customer status error:', error)

    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid customer ID.',
      })
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to update customer account status.',
    })
  }
}

module.exports = {
  getDashboardStats,
  getAllCustomers,
  getCustomerById,
  updateCustomerStatus,
}
