const BaseController = require('@controllers/BaseController')
const ErrorHandler = require('@utils/ErrorHandler')
const FacebookPageCloneTargetModel = require('@models/facebookPageCloneTarget')
const CloneContentDataModel = require('@models/cloneContentData')

const errHandler = new ErrorHandler()

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
const delay = (time) => {
  return new Promise((resolve) => setTimeout(resolve, time))
}

class FacebookPageCloneTargetController extends BaseController {
  static async createFacebookPage(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const { body } = req
      console.log('body :>> ', body)
      const data = new FacebookPageCloneTargetModel(body)
      const result = await data.save()

      return result
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async listFacebookPage(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const result = await FacebookPageCloneTargetModel.find()
      return result
    } catch (error) {
      console.log(error)
      return errHandler.sendError(req, res, error)
    }
  }

  static async update(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const id = req.params.id
      const { body } = req
      const data = await FacebookPageCloneTargetModel.findOneAndUpdate(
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
      const shortName = req.params.shortName
      const pageCloneTarget = await FacebookPageCloneTargetModel.findOne({
        shortName,
      })
      const cloneContent = await CloneContentDataModel.find({
        pageShortName: shortName,
        finished: false,
      })
      console.log('pageCloneTarget :>> ', pageCloneTarget)
      if (cloneContent) {
        cloneContent.forEach(async (content, index) => {
          console.log('index delete :>> ', index)
          if (content.dir) {
            console.log('dire :>> ', content.dir)
            var rimraf = require('rimraf')
            rimraf.sync(content.dir)
          }
          if (content?.files?.length > 0) {
            var rimraf = require('rimraf')
            rimraf.sync(content.files[0])
          }
          await CloneContentDataModel.findOneAndDelete({
            _id: content._id,
          })
        })
      }

      const result = await FacebookPageCloneTargetModel.findOneAndDelete({
        shortName,
      })
      console.log('result :>> ', result)
      return result
    } catch (error) {
      console.log('error :>> ', error)
      return errHandler.sendError(req, res, error)
    }
  }
  static async getFacebookPageById(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const id = req.params.id
      const result = await FacebookPageCloneTargetModel.findOne({
        _id: id,
      })

      return result
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async migratePage(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin', 'user'])

      const pages = await FacebookPageCloneTargetModel.find({
        platform: 'Facebook',
      }).sort({
        updatedAt: 1,
      })
      console.log('pages :>> ', pages.length)
      const results = []
      for (const page of pages) {
        console.log('data :>> ', page)
        const result = await FacebookPageCloneTargetModel.findOneAndUpdate(
          { shortName: page.shortName },
          {
            accountCloneFacebookId: '61572321794459',
          },
          {
            returnOriginal: false,
          },
        )
        results.push(result)
      }
      console.log('All items processed:', results)
      return results
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async countContentPage(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin', 'user'])

      const pages = await FacebookPageCloneTargetModel.find({
        // platform: 'IG',
      })
      console.log('pages :>> ', pages.length)
      const results = []
      for (const page of pages) {
        const contentDatas = await CloneContentDataModel.find({
          pageShortName: page.shortName,
          finished: true,
          isError: false,
        })
        console.log('contentDatas :>> ', contentDatas.length)
        await FacebookPageCloneTargetModel.findOneAndUpdate(
          { _id: page._id },
          { countContent: contentDatas.length },
        )
        results.push(page.name)
      }
      console.log('All items processed:', results)
      return results
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
}

module.exports = FacebookPageCloneTargetController
