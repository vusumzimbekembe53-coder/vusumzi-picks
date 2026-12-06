
const mongoose = require('mongoose')

const promotionSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, 'Promotion code is required'],
      unique: true,
      trim: true,
      uppercase: true,
      minlength: [3, 'Promotion code must be at least 3 characters'],
      maxlength: [20, 'Promotion code cannot exceed 20 characters'],
    },

    discountType: {
      type: String,
      required: true,
      enum: ['percentage', 'fixed'],
    },

    discountValue: {
      type: Number,
      required: [true, 'Discount value is required'],
      min: [0.01, 'Discount value must be greater than zero'],
    },

    minimumOrderAmount: {
      type: Number,
      default: 0,
      min: [0, 'Minimum order amount cannot be negative'],
    },

    expiryDate: {
      type: Date,
      required: [true, 'Promotion expiry date is required'],
    },

    usageLimit: {
      type: Number,
      default: null,
      min: [1, 'Usage limit must be at least 1'],
    },

    usageCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
)

promotionSchema.pre('validate', function () {
  if (
    this.discountType === 'percentage' &&
    this.discountValue > 100
  ) {
    this.invalidate(
      'discountValue',
      'Percentage discount cannot exceed 100%'
    )
  }
})

module.exports = mongoose.model('Promotion', promotionSchema)
