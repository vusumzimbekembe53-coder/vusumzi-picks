
const cloudinary = require('../config/cloudinary')
const { Readable } = require('stream')

const uploadToCloudinary = (file, folder, resourceType = 'image') => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: resourceType,
        use_filename: true,
        unique_filename: true,
      },
      (error, result) => {
        if (error) {
          return reject(error)
        }

        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          resourceType: result.resource_type,
          format: result.format,
        })
      }
    )

    Readable.from(file.buffer).pipe(uploadStream)
  })
}

module.exports = uploadToCloudinary
