const multer = require('multer')
class UploadFile {
  async upload(req, res, folder) {
    try {
      return new Promise((resolve, reject) => {
        const storage = multer.diskStorage({
          destination: function (req, file, cb) {
            cb(null, folder || 'public/uploads')
          },
          filename: function (req, file, cb) {
            cb(null, `${Date.now()}-${file.originalname}`)
          },
        })
        const upload = multer({ storage: storage }).array('files')
        upload(req, res, function (error) {
          if (error instanceof multer.MulterError) {
            reject(error)
          } else {
            resolve(res.req?.files)
          }
        })
      })
    } catch (error) {
      console.log('object :>> ', error)
      return null
    }
  }
}
module.exports = UploadFile
