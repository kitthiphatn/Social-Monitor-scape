const UserModel = require('@models/users')
class BaseController {
  static async checkTokenAvailable(req, roles) {
    const { token } = req.headers
    let user
    try {
      user = await UserModel.findOne({ token })
      if (!user) throw { code: 498, message: 'Your token is invalid' }

      const todayDate = new Date()
      const tokenDate = new Date(user.tokenExpiredAt)

      if (todayDate > tokenDate)
        throw { code: 498, message: 'Token is expired' }
      if (!roles.includes(user.role))
        throw { code: 498, message: 'Invalid role' }
      return user
    } catch (err) {
      return Promise.reject(err)
    }
  }
  static async checkTokenAvailableQueryParams(req, roles) {
    const { token } = req.params
    let user
    try {
      user = await UserModel.findOne({ token })
      if (!user) throw { code: 498, message: 'Your token is invalid' }

      const todayDate = new Date()
      const tokenDate = new Date(user.tokenExpiredAt)

      if (todayDate > tokenDate)
        throw { code: 498, message: 'Token is expired' }
      if (!roles.includes(user.role))
        throw { code: 498, message: 'Invalid role' }
      return user
    } catch (err) {
      return Promise.reject(err)
    }
  }
}

module.exports = BaseController
