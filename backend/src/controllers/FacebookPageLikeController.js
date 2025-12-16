const BaseController = require('@controllers/BaseController')
const ErrorHandler = require('@utils/ErrorHandler')
const FacebookPageLikeModel = require('@models/facebookPageAccountLike')
const FacebookBotHandler = require('@utils/FacebookBotHandler')

const errHandler = new ErrorHandler()
const facebookBotHandler = new FacebookBotHandler()

const delay = (time) => {
  return new Promise((resolve) => setTimeout(resolve, time))
}

class FacebookPageController extends BaseController {
  static async createFacebookPageLike(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const { body } = req
      const user = new FacebookPageLikeModel(body)
      console.log('user', user)
      const result = await user.save()

      return result
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async createFacebookPageLikeArray(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const { body } = req
      const user = await FacebookPageLikeModel.insertMany(body)
      console.log('user', user)

      return user
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async getFacebookPageLike(req, res) {
    try {
      console.log('getFacebookPageLike :>> ')
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const result = await FacebookPageLikeModel.aggregate([
        {
          $addFields: {
            accountShareIdObjectId: { $toObjectId: '$accountShareId' },
          },
        },
        {
          $lookup: {
            from: 'facebookaccounts',
            localField: 'accountShareIdObjectId',
            foreignField: '_id',
            as: 'account',
          },
        },
      ]).sort({
        follower: -1,
      })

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
      const data = await FacebookPageLikeModel.findOneAndUpdate(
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

  static async updateFollower(req, res) {
    try {
      const dlt = 10 * 1000
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const owner = req.params.owner
      const pages = await FacebookPageLikeModel.find({
        isOwner: false,
        owner,
        platform: 'Facebook',
      }).sort({ follower: -1 })
      console.log('pages', pages.length)
      pages.map(async (page, index) => {
        await delay((index + 1) * dlt)
        if (['TikTok', 'Facebook'].includes(page.platform)) {
          const { likes, follower } =
            await facebookBotHandler.getPageFollowerUpdate(
              page.link,
              page.platform,
            )
          console.log('likes :>> ', likes)
          console.log('follower :>> ', follower)
          const date = new Date()
          await FacebookPageLikeModel.findOneAndUpdate(
            { _id: page._id },
            {
              likes,
              follower,
              $push: {
                likeLogs: { date, sum: likes },
                followerLogs: { date, sum: follower },
              },
            },
            {
              returnOriginal: false,
            },
          )
        }
      })

      const result = await FacebookPageLikeModel.aggregate([
        {
          $addFields: {
            accountShareIdObjectId: { $toObjectId: '$accountShareId' },
          },
        },
        {
          $lookup: {
            from: 'facebookaccounts',
            localField: 'accountShareIdObjectId',
            foreignField: '_id',
            as: 'account',
          },
        },
      ])
      return result
    } catch (error) {
      return errHandler.sendError(req, res, 'error')
    }
  }
}

module.exports = FacebookPageController
