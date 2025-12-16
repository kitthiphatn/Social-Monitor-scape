const BaseController = require('@controllers/BaseController')
const FacebookGroupModel = require('@models/facebookGroup')
const FacebookAccountModel = require('@models/facebookAccount')
const ErrorHandler = require('@utils/ErrorHandler')
const UtilFacebookHandler = require('@utils/UtilFacebookHandler')

const playwright = require('playwright')
const browserType = 'chromium'
const isProxyEnabled = process.env.PROXY_ENABLE === 'true'
const launchOptions = {
  headless: false,
  executablePath: process.env.executablePath,
}

const browserTimeOut = 30 * 1000

const errHandler = new ErrorHandler()
const utilFacebookHandler = new UtilFacebookHandler()
class FacebookGroupController extends BaseController {
  static async getAll(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin', 'user'])
      const result = await FacebookGroupModel.find().sort({
        type: 1,
        member: -1,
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
      const data = new FacebookGroupModel(body)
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
      const data = await FacebookGroupModel.findOneAndUpdate(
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
  static async migrate(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const { type } = req.body
      console.log('type :>> ', type)
      // const data = await FacebookGroupModel.find({ type }).limit(4)
      const data = await FacebookGroupModel.updateMany(
        { type },
        { type: 'cam' },
      )
      console.log('data :>> ', data)

      return data.length
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async updateMember(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const type = req.params.type
      const groups = await FacebookGroupModel.find({
        type,
        active: true,
        // member: 0,
        member: undefined,
      })
      console.log('groups.length :>> ', groups.length)
      const account = await FacebookAccountModel.findOne({
        // facebookId: '100088361986324', //จริยา แสงโสมชัย
        facebookId: '100090724531666', //ศิริลักษณ์ บัวแก้ว
      })
      if (isProxyEnabled && process.env.PROXY_SERVER) {
        launchOptions.proxy = {
          server: process.env.PROXY_SERVER,
          username: process.env.PROXY_USERNAME || undefined,
          password: process.env.PROXY_PASSWORD || undefined,
        }
      }
      console.log('launchOptions :>> ', launchOptions)
      const browser = await playwright[browserType].launch(launchOptions)
      const context = await browser.newContext()
      context.setDefaultTimeout(browserTimeOut)
      const page = await utilFacebookHandler.facebookLogin(account, context)
      groups.map(async (group, index) => {})
      for (const [index, group] of groups.entries()) {
        console.log('group.name :>> ', group.name)
        const member = await utilFacebookHandler.getMember(page, group)
        console.log('member :>> ', member)
        await FacebookGroupModel.findOneAndUpdate(
          { shortName: group.shortName },
          { member },
        )
      }
      await browser.close()
      return groups
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async delete(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const id = req.params.id
      const data = await FacebookGroupModel.findOneAndDelete({ _id: id })

      return data
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async getGroupByType(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin', 'user'])
      const type = req.params.type
      const target = req.params.target
      let groups = []
      const result = await FacebookGroupModel.find({
        type,
        active: true,
      }).select({ _id: 0, name: 1, link: 1 })
      if (target == 'p') {
        groups = result.map((g) => g.link)
      } else if (target == 's') {
        groups = result.map((g) => g.name)
      } else {
        groups = result
      }

      return { length: result.length, groups }
    } catch (error) {
      console.log('error :>> ', error)
      return errHandler.sendError(req, res, error)
    }
  }
  static async autoJoinGroup(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin', 'user'])
      const { shortName, type } = req.body
      const account = await FacebookAccountModel.findOne({
        facebookId: shortName,
      })
      const groups = await FacebookGroupModel.find({ type }).sort({
        member: -1,
      })
      if (isProxyEnabled && process.env.PROXY_SERVER) {
        launchOptions.proxy = {
          server: process.env.PROXY_SERVER,
          username: process.env.PROXY_USERNAME || undefined,
          password: process.env.PROXY_PASSWORD || undefined,
        }
      }
      console.log('launchOptions :>> ', launchOptions)
      const browser = await playwright[browserType].launch(launchOptions)
      const context = await browser.newContext()
      context.setDefaultTimeout(browserTimeOut)
      const page = await utilFacebookHandler.facebookLogin(account, context)
      const result = []
      for (const [index, group] of groups.entries()) {
        console.log('index :>> ', index)
        const join = await utilFacebookHandler.joinGroup(page, group)
        result.push(join)
      }
      await browser.close()
      return result
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
}

module.exports = FacebookGroupController
