
const multer = require('multer')
const path = require('path')

const storage = multer.memoryStorage()

const allowedImages = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
}

const fileFilter = (req, file, cb) => {
  // Normalize the filename before checking its extension.
  const filename = path
    .basename(file.originalname.replace(/\\/g, '/'))
    .trim()

  const extension = path.extname(filename).toLowerCase()

  console.log('Upload received:', {
    filename,
    extension,
    mimetype: file.mimetype,
  })

  // Accept GLB files even if the browser reports an unusual MIME type.
  if (extension === '.glb') {
    return cb(null, true)
  }

  // Validate image extensions and MIME types.
  if (allowedImages[extension]) {
    if (file.mimetype !== allowedImages[extension]) {
      return cb(new Error('Invalid image file type.'))
    }

    return cb(null, true)
  }

  return cb(
    new Error(
      `Unsupported file: ${filename}. Only JPG, JPEG, PNG, WEBP and GLB files are allowed.`
    )
  )
}

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024,
    files: 9,
  },
})

module.exports = upload
