const BaseController = require('@controllers/BaseController')
const TwitterAccountModel = require('@models/twitterAccount')
const ErrorHandler = require('@utils/ErrorHandler')
const UtilHandler = require('@utils/UtilHandler')
const xPath = require('@utils/Xpath')

const errHandler = new ErrorHandler()
const utilHandler = new UtilHandler()
const playwright = require('playwright')
const browserType = 'chromium'
const loginPage = 'https://twitter.com/i/flow/login'

const browserTimeOut = 10 * 10 * 1000
const delayTime = 5 * 1000
const headlessBrowser = false

const delay = (time) => {
  return new Promise((resolve) => setTimeout(resolve, time))
}

class FacebookController extends BaseController {
  static async getAccounts(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin', 'user'])
      const result = await TwitterAccountModel.find()

      return result
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async createAccount(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin', 'user'])
      const { body } = req
      const account = new TwitterAccountModel(body)
      console.log('user', account)
      const result = await account.save()

      return result
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async updateAccount(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin', 'user'])
      const id = req.params.id
      const { body } = req
      const result = await TwitterAccountModel.findOneAndUpdate(
        { _id: id },
        body,
        {
          returnOriginal: false,
        },
      )

      return result
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
}

module.exports = FacebookController
