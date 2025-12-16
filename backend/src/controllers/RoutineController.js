const BaseController = require('@controllers/BaseController')
const FacebookAccountModel = require('@models/facebookAccount')
const RoutineModel = require('@models/routine')
const ErrorHandler = require('@utils/ErrorHandler')
const FacebookBotHandler = require('@utils/FacebookBotHandler')

const FBHandler = new FacebookBotHandler()
const errHandler = new ErrorHandler()
class RoutineController extends BaseController {
  static async getAll(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin', 'user'])
      const result = await RoutineModel.find().sort({
        createdAt: -1,
      })

      return result
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async create(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const { body } = req
      const data = new RoutineModel(body)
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
      const data = await RoutineModel.findOneAndUpdate({ _id: id }, body, {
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
      const data = await RoutineModel.findOneAndDelete({ _id: id })

      return data
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async execute(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const { body } = req
      const id = req.params.id
      const routineModel = await RoutineModel.findOne({ _id: id })
      const accounts = await FacebookAccountModel.find({
        status: 'true',
        group: routineModel.group,
      })
      console.log('body :>> ', routineModel)
      if (routineModel.isCloneActive) {
        const account = await FacebookAccountModel.findOne({
          _id: routineModel.cloneDesId,
        })
        const info = {
          action: 'cloneAc',
          cloneTarget: routineModel.cloneTarget,
        }
        await FBHandler.processItem(0, account, info)
      }
      const info = {
        action: 'routineFlow',
        routineModel,
      }
      await FBHandler.runWithConcurrency(accounts, info)
      return body
    } catch (error) {
      console.log('error :>> ', error)
      return errHandler.sendError(req, res, error)
    }
  }
}

module.exports = RoutineController
