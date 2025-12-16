const BaseController = require('@controllers/BaseController')
const MassageListModel = require('@models/massageList')
const ErrorHandler = require('@utils/ErrorHandler')

const errHandler = new ErrorHandler()
class MassageManageController extends BaseController {
  static async getAll(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin', 'user'])
      const result = await MassageListModel.find()

      return result
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async create(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const { body } = req
      const data = new MassageListModel(body)
      const result = await data.save()

      return result
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async update(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const id = req.params.id
      const { body } = req
      const data = await MassageListModel.findOneAndUpdate({ _id: id }, body, {
        returnOriginal: false,
      })

      return data
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }

  static async delete(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const id = req.params.id
      const data = await MassageListModel.findOneAndDelete({ _id: id })

      return data
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
}

module.exports = MassageManageController
