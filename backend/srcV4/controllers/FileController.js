const BaseController = require('@controllers/BaseController')
const ErrorHandler = require('@utils/ErrorHandler')
const errHandler = new ErrorHandler()
class FileController extends BaseController {
  static async getImages(req, res) {
    try {
      let path
      await super.checkTokenAvailableQueryParams(req, ['system', 'admin'])
      const { type, dir, id } = req.params
      path = `./result/${type}/${dir}/${id}`
      const fs = require('fs')
      if (!fs.existsSync(path)) {
        path = './public/404.png'
      }

      return path
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
}

module.exports = FileController
