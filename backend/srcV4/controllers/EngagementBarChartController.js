const BaseController = require('@controllers/BaseController')
const ErrorHandler = require('@utils/ErrorHandler')
const EngagementBarChartModel = require('@models/engagementBarChart')
const FacebookPageDataModel = require('@models/facebookPageData')

const errHandler = new ErrorHandler()

class EngagementBarChartController extends BaseController {
  static async getEngagementBarChart(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const result = await EngagementBarChartModel.find({ active: true })
      return result
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }

  static async getEngagementBarChartById(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin', 'user'])
      const id = req.params.id
      const result = await EngagementBarChartModel.findOne({ _id: id })

      return result
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }

  static async createEngagementBarChart(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const { body } = req
      const data = new EngagementBarChartModel(body)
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
      const data = await EngagementBarChartModel.findOneAndUpdate(
        { _id: id },
        body,
        {
          returnOriginal: false,
        },
      )

      return data
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }

  static async delete(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const id = req.params.id
      const data = await EngagementBarChartModel.findOneAndDelete({ _id: id })

      return data
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
}

module.exports = EngagementBarChartController
