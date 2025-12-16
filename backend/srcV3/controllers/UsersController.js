const BaseController = require('@controllers/BaseController')
const ErrorHandler = require('@utils/ErrorHandler')
const UserModel = require('@models/users')

const errHandler = new ErrorHandler()
const randtoken = require('rand-token')

class UsersController extends BaseController {
  static async initUser(req, res) {
    try {
      const user = new UserModel({
        userName: 'admin',
        password:
          '03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4', //1234
        role: 'system',
        fullName: 'XXX XXXX',
        email: 'xxxx@xxxx.xxx',
        unit: '-',
        rankAbbrName: '-',
      })
      console.log('user', user)
      const result = await user.save()

      return result
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }

  static async getUsers(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const result = await UserModel.find()

      return result
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }

  static async getUser(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin', 'user'])
      const id = req.params.id
      const result = await UserModel.findOne({ _id: id })

      return result
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }

  static async login(req, res) {
    try {
      let response = {}
      const { userName, password } = req.body
      let user = await UserModel.findOne({ userName })
      if (password !== user?.password)
        throw { code: 400, message: 'ชื่อผู้ใช้ หรือ รหัสผ่านไม่ถูกต้อง' }

      const token = randtoken.generate(16)
      const tokenExpiredAt = new Date(Date.now() + 3600 * 1000 * 24 * 30) // 60 day
      await UserModel.findOneAndUpdate(
        { _id: user._id },
        { token, tokenExpiredAt },
        { new: true },
      )
      response = {
        token,
        tokenExpiredAt,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        unit: user.unit,
        rankAbbrName: user.rankAbbrName,
      }
      return response
    } catch (error) {
      console.log('error', error)
      return errHandler.sendError(req, res, error)
    }
  }

  static async createUser(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const { body } = req
      const user = new UserModel(body)
      console.log('user', user)
      const result = await user.save()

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
      const data = await UserModel.findOneAndUpdate({ _id: id }, body, {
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
      const data = await UserModel.findOneAndDelete({ _id: id })

      return data
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
}

module.exports = UsersController
