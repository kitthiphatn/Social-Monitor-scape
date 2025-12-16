const BaseController = require('@controllers/BaseController')
const MassageListModel = require('@models/massageList')
const ContentCalendarModel = require('@models/contentCalendar')
const ContentDataModel = require('@models/contentData')
const CloneContentDataModel = require('@models/cloneContentData')
const FacebookPageModel = require('@models/facebookPage')
const ErrorHandler = require('@utils/ErrorHandler')
const UtilHandler = require('@utils/UtilHandler')
const FacebookBotHandler = require('@utils/FacebookBotHandler')

const utilHandler = new UtilHandler()
const FBHandler = new FacebookBotHandler()
const errHandler = new ErrorHandler()
class ContentCalendarController extends BaseController {
  static async getAll(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin', 'user'])
      const result = await ContentCalendarModel.find()

      return result
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async create(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const { body } = req
      const data = new ContentCalendarModel(body)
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
      const data = await ContentCalendarModel.findOneAndUpdate(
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
      const data = await ContentCalendarModel.findOneAndDelete({ _id: id })

      return data
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async execute(req, res) {
    const dayjs = require('dayjs')
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const id = req.params.id
      let massageList = []
      const contentCalendarModel = await ContentCalendarModel.findOne({
        _id: id,
      })
      if (contentCalendarModel.massageId) {
        massageList = await MassageListModel.findOne({
          _id: contentCalendarModel.massageId,
        })
        massageList = massageList.data.split(',')
      }
      const pageTarget = await FacebookPageModel.findOne({
        shortName: contentCalendarModel.targetShortName,
      })
      const formatted = dayjs(contentCalendarModel.beginDate).format(
        'DD/MM/YYYY',
      )
      const ipDate = await utilHandler.getValidDate(formatted)
      const dateList = await FBHandler.getDateList(
        ipDate,
        contentCalendarModel.amount,
      )
      console.log('body :>> ', contentCalendarModel)
      console.log('dateList :>> ', dateList)
      for (const [dateIndex, date] of dateList.entries()) {
        const h = await utilHandler.getRandomHour()
        console.log('h :>> ', h)
        console.log('date :>> ', date)
        if (contentCalendarModel.sourceType === 'content') {
          const query = {
            $and: [
              { $or: [{ contentType: contentCalendarModel.contentType }] },
              { tags: { $in: contentCalendarModel.tags } },
              {
                finished: true,
                isReuse: true,
                type: contentCalendarModel.type,
              },
            ],
          }
          console.log('query :>> ', query)
          const contentData = await ContentDataModel.find(query)
          const random = Math.floor(Math.random() * contentData.length)
          const content = contentData[random]
          console.log('content :>> ', content)
          await FBHandler.postContentScheduleMainNew(
            content,
            pageTarget,
            date,
            h,
          )
        } else if (contentCalendarModel.sourceType === 'cloneContent') {
          const query = {
            $and: [
              { $or: [{ contentType: contentCalendarModel.contentType }] },
              { pageName: { $in: contentCalendarModel.shortName } },
              {
                finished: true,
                isReuse: true,
                isError: false,
              },
            ],
          }
          const cloneContentData = await CloneContentDataModel.find(query)
          if (!cloneContentData) break
          const random = Math.floor(Math.random() * cloneContentData.length)
          const content = cloneContentData[random]
          if (contentCalendarModel.massageId) {
            const randomMsg = Math.floor(Math.random() * massageList.length)
            content.msg = massageList[randomMsg]
          }
          console.log('content :>> ', content)
          await FBHandler.postContentScheduleMainNew(
            content,
            pageTarget,
            date,
            h,
          )
        }
      }

      return req.body
    } catch (error) {
      console.log('error :>> ', error)
      return errHandler.sendError(req, res, error)
    }
  }
}

module.exports = ContentCalendarController
