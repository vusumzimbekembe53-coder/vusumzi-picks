
const uploadToCloudinary = require('../utils/cloudinaryUpload')

const uploadProductMedia = async (req, res) => {
  try {
    const imageFiles = req.files?.images || []
    const modelFile = req.files?.model?.[0]

    if (imageFiles.length === 0 && !modelFile) {
      return res.status(400).json({
        success: false,
        message: 'Please select at least one image or 3D model.',
      })
    }

    // Upload product images
    const images = await Promise.all(
      imageFiles.map((file) =>
        uploadToCloudinary(
          file,
          'vusumzipicks/images',
          'image'
        )
      )
    )

    // Upload 3D model
    let model = null

    if (modelFile) {
      model = await uploadToCloudinary(
        modelFile,
        'vusumzipicks/models',
        'raw'
      )
    }

    return res.status(200).json({
      success: true,
      message: 'Product media uploaded successfully.',
      images: images.map((image) => image.url),
      model: model?.url || '',
    })
  } catch (error) {
    console.error('Product media upload error:', error)

    return res.status(500).json({
      success: false,
      message: 'Failed to upload product media.',
    })
  }
}

module.exports = { uploadProductMedia }
