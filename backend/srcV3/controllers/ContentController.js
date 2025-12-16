const ContentDataModel = require('@models/contentData')
const FacebookPageModel = require('@models/facebookPage')
const FacebookAccountModel = require('@models/facebookAccount')
const BaseController = require('@controllers/BaseController')
const FacebookBotHandler = require('@utils/FacebookBotHandler')
const UtilHandler = require('@utils/UtilHandler')
const ErrorHandler = require('@utils/ErrorHandler')

const utilHandler = new UtilHandler()
const FBHandler = new FacebookBotHandler()
const errHandler = new ErrorHandler()
const multer = require('multer')
const fs = require('fs')
const mkdirp = require('mkdirp')
const playwright = require('playwright')
const browserType = 'chromium'
const browserTimeOut = 10 * 10 * 10000

const mapTime = [
  ['6', '20'],
  ['7', '22'],
  ['7', '55'],
  ['8', '19'],
  ['8', '55'],
  ['9', '58'],
  ['11', '35'],
  ['12', '35'],
  ['14', '55'],
  ['15', '25'],
  ['16', '32'],
  ['17', '12'],
  ['18', '04'],
  ['18', '57'],
  ['19', '43'],
  ['20', '13'],
  ['20', '35'],
  ['20', '55'],
  ['21', '25'],
]

const delay = (time) => {
  return new Promise((resolve) => setTimeout(resolve, time))
}

const getRandomMinutes = () => {
  const randomNum = Math.floor(Math.random() * 60)
  return String(randomNum).padStart(2, '0')
}

const getDirDirDate = () => {
  const date = new Date()
  const year = date.toLocaleString('default', { year: 'numeric' })
  const month = date.toLocaleString('default', { month: '2-digit' })
  const day = date.toLocaleString('default', { day: '2-digit' })
  const formattedDate = year + '/' + month + '/' + day
  console.log(formattedDate)
  return formattedDate
}
const getFileType = (files) => {
  let type = ''
  const fileType = files[0].split('.').pop()
  console.log('fileType', fileType)
  if (files.length > 1) {
    type = 'album'
  } else if (fileType == 'mp4') {
    type = 'reel'
  } else {
    type = 'img'
  }
  return type
}

const mkDir = (dir) => {
  return new Promise(async (resolve, reject) => {
    try {
      const timeSt = Date.now()
      const isDirExist = fs.existsSync(`${dir}/${timeSt}`)
      if (!isDirExist) {
        await mkdirp.sync(`${dir}/${timeSt}`)
        await mkdirp.sync(`${dir}/${timeSt}/org`)
      }
      resolve(`${dir}/${timeSt}`)
    } catch (error) {
      console.log('error', error)
      reject(error)
    }
  })
}

const upload = (req, res, folder) => {
  try {
    console.log('folder', folder)
    return new Promise((resolve, reject) => {
      const storage = multer.diskStorage({
        destination: function (req, file, cb) {
          cb(null, folder || 'public/uploads')
        },
        filename: function (req, file, cb) {
          console.log('file', file)
          const type = file.mimetype.split('/')[1]
          const randomNum = Math.floor(Math.random() * 100)
          cb(null, `${Date.now()}_${randomNum}.${type}`)
        },
      })
      const upload = multer({ storage: storage }).array('files')
      upload(req, res, function (error) {
        if (error instanceof multer.MulterError) {
          reject(error)
        } else {
          resolve(res.req?.files)
        }
      })
    })
  } catch (error) {
    console.log('object :>> ', error)
    return null
  }
}
const uploadOrg = (req, res, folder) => {
  console.log('Orgfolder', folder)
  try {
    return new Promise((resolve, reject) => {
      const storage = multer.diskStorage({
        destination: function (req, file, cb) {
          cb(null, folder || 'public/uploads')
        },
        filename: function (req, file, cb) {
          console.log('orgContent', file)
          const type = file.mimetype.split('/')[1]
          cb(null, `${Date.now()}.${type}`)
        },
      })
      const upload = multer({ storage: storage }).array('orgContent')
      upload(req, res, function (error) {
        if (error instanceof multer.MulterError) {
          reject(error)
        } else {
          resolve(res.req?.files)
        }
      })
    })
  } catch (error) {
    console.log('object :>> ', error)
    return null
  }
}

const facebookLogin = (account, shortName, context) => {
  try {
    return new Promise(async (resolve, reject) => {
      const cookies = [
        {
          name: 'c_user',
          value: account.facebookId,
          path: '/',
          domain: '.facebook.com',
        },
        {
          name: 'xs',
          value: account.facebookXs,
          path: '/',
          domain: '.facebook.com',
        },
        {
          name: 'i_user',
          value: shortName,
          path: '/',
          domain: '.facebook.com',
        },
      ]
      context.addCookies(cookies)
      const page = await context.newPage()
      resolve(page)
    })
  } catch (error) {
    console.log('object :>> ', error)
    return null
  }
}

const switchPage = (page, pageName) => {
  try {
    return new Promise(async (resolve, reject) => {
      await page.goto('https://business.facebook.com/')
      await page.waitForLoadState('load')
      let pageNameText = ''
      const pageNameXPath = await page.$(
        '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div/div/div[2]/div[2]/div/div/div[3]/div[1]/div[2]/div/div[1]/div',
      )
      const isPageNameXPath = await page.isVisible(
        '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div/div/div[2]/div[2]/div/div/div[3]/div[1]/div[2]/div/div[1]/div',
      )
      if (isPageNameXPath && pageNameXPath)
        pageNameText = await pageNameXPath.textContent()

      console.log('pageNameText :>> ', pageNameText)
      console.log('pageName :>> ', pageName)
      if (pageNameText == pageName) {
        resolve(page)
      } else {
        await page.waitForTimeout(3000)
        await page.click(
          `//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[3]/div/div/div[1]/div/div/div[1]/div/div[2]/div/a`,
        )
        await page.waitForTimeout(1000)
        const inputMsg = await page.locator(
          '//html/body/div[5]/div/div/div/div/div/div/div/div[1]/div/div/div[2]/div/div/div/div[1]/div[2]/div/div/input',
        )
        await inputMsg.type(pageName)
        await page.waitForTimeout(3000)
        await page.click(
          `//html/body/div[5]/div/div/div/div/div/div/div/div[2]/div[1]/div/div/div/div[2]/div/li`,
        )
        await page.waitForTimeout(3000)
        await page.reload()
        await page.waitForLoadState('load')
        resolve(page)
      }
    })
  } catch (error) {
    console.log('object :>> ', error)
    return null
  }
}

const plusDate = (dateString, plus) => {
  const [day, month, year] = dateString.split('/').map(Number) // Parse day, month, year
  const date = new Date(year, month - 1, day) // Create Date object (month is 0-based)
  date.setDate(date.getDate() + plus) // Add one day
  const newDay = String(date.getDate()).padStart(2, '0') // Ensure two-digit day
  const newMonth = String(date.getMonth() + 1).padStart(2, '0') // Ensure two-digit month
  const newYear = date.getFullYear()
  return `${newDay}/${newMonth}/${newYear}` // Return in DD/MM/YYYY format
}

const postContentMain = async (dir, target) => {
  const browser = await playwright[browserType].launch({
    headless: false,
  })
  try {
    return new Promise(async (resolve, reject) => {
      const contentData = await ContentDataModel.findOne({ dir })
      console.log('contentData :>> ', contentData)
      const pageTarget = await FacebookPageModel.findOne({ _id: target[0] })
      const account = await FacebookAccountModel.findOne({
        _id: pageTarget.accountOwnerId,
      })
      const context = await browser.newContext()
      context.setDefaultTimeout(browserTimeOut)
      const page = await facebookLogin(account, pageTarget.shortName, context)
      await page.goto('https://web.facebook.com/')
      const postRes = await FBHandler.facebookPost(page, contentData, 'org')
      console.log('postRes :>> ', postRes)
      const pageUpdate = await FacebookPageModel.findOneAndUpdate(
        { _id: pageTarget._id },
        { $push: { contentPost: contentData.dir } },
        { new: true },
      )
      const contentUpdate = await ContentDataModel.findOneAndUpdate(
        { _id: contentData.id },
        { $push: { pagePost: pageTarget.name } },
        { new: true },
      )
      console.log('pageUpdate :>> ', pageUpdate)
      console.log('contentUpdate :>> ', contentUpdate)
      await browser.close()
      resolve(contentUpdate)
    })
  } catch (error) {
    await browser.close()
    console.log('object :>> ', error)
    return null
  }
}
const postContentScheduleMain = async (
  originalDateSchedule,
  contentData,
  target,
  mapTime,
  dateIndex,
) => {
  try {
    return new Promise(async (resolve, reject) => {
      console.log('contentData :>> ', contentData)
      const pageTarget = await FacebookPageModel.findOne({ _id: target })
      console.log('pageTarget :>> ', pageTarget)
      const account = await FacebookAccountModel.findOne({
        _id: pageTarget.accountOwnerId,
      })
      const browser = await playwright[browserType].launch({
        headless: false,
      })
      const context = await browser.newContext()
      context.setDefaultTimeout(browserTimeOut)
      let page = await facebookLogin(account, pageTarget.shortName, context)
      page = await switchPage(page, pageTarget.name)
      await page.waitForTimeout(3000)
      await page.goto(
        'https://business.facebook.com/latest/composer/?ref=biz_web_home_create_post&nav_ref=internal_nav&context_ref=HOME',
      )
      if (
        contentData.contentType === 'img' ||
        contentData.contentType === 'video' ||
        contentData.contentType === 'album'
      ) {
        await page.waitForTimeout(5000)
        await page.hover("//div[@aria-label='เลือกการเพิ่มรูปภาพ']")
        await page.waitForTimeout(1000)
        await page.waitForTimeout(5000)
        const [fileChooser] = await Promise.all([
          page.waitForEvent('filechooser'), // Waits for the file chooser event
          page.click("//div[@aria-label='เลือกการเพิ่มรูปภาพ']"),
        ])
        await fileChooser.setFiles(contentData.files.reverse()) // Replace with your file path
        page.click(
          "//div[@aria-label='เขียนในกล่องโต้ตอบเพื่อเพิ่มข้อความในโพสต์ของคุณ']",
        )
        await page.waitForTimeout(5000)
        const inputMsg = await page.locator(
          await FBHandler.getXPathValid(page, [
            "//div[@aria-label='เขียนในกล่องโต้ตอบเพื่อเพิ่มข้อความในโพสต์ของคุณ']",
          ]),
        )
        await inputMsg.type(contentData.msg)
        page.click("//input[@aria-label='กำหนดวันที่และเวลา']")
        await page.waitForTimeout(5000)
        const dataInput = await FBHandler.getXPathValid(page, [
          '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div/div/div[1]/div/div/div/div/div/div/div[2]/div/div[1]/div/div/div[1]/div[1]/div/div[5]/div/div/div[1]/div[2]/div[2]/div[2]/div[2]/div/div[2]/div/div/div/div[1]/div/div[2]/div/div/div/div[1]/div[2]/div/div/input',
          '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div/div/div[1]/div/div/div/div/div/div/div[2]/div/div[1]/div/div/div[1]/div[1]/div/div[4]/div/div/div[1]/div[2]/div[2]/div[2]/div[2]/div/div[2]/div/div/div/div[1]/div/div[2]/div/div/div/div[1]/div[2]/div/div/input',
          '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div/div/div[1]/div/div/div/div/div/div[2]/div/div/div[1]/div[1]/div[5]/div/div/div[1]/div[2]/div[2]/div[2]/div[2]/div/div[2]/div/div/div/div[1]/div/div[2]/div/div/div/div[1]/div[2]/div/div/input',
        ])

        const dateSchedule = plusDate(originalDateSchedule, dateIndex)
        console.log('dateSchedule :>> ', dateSchedule)
        await page.fill(dataInput, '')
        await page.fill(dataInput, dateSchedule)

        await page.waitForTimeout(2000)

        page.click("//input[@aria-label='ชั่วโมง']")
        await page.waitForTimeout(2000)
        const inputH = await page.locator(
          await FBHandler.getXPathValid(page, [
            "//input[@aria-label='ชั่วโมง']",
          ]),
        )
        const inputM = await page.locator(
          await FBHandler.getXPathValid(page, ["//input[@aria-label='นาที']"]),
        )
        await inputH.type(mapTime[0])

        await inputM.type(getRandomMinutes())
        await page.waitForTimeout(10000)
        await page.click(
          await FBHandler.getXPathValid(page, [
            '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div/div/div[1]/div/div/div/div/div/div[2]/div/div/div[1]/div[2]/div/div/div/div/div[1]/div[2]/div[2]/div/div[2]/div',
            '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div/div/div[1]/div/div/div/div/div/div/div[2]/div/div[1]/div/div/div[2]/div/div/div/div/div/div[1]/div[2]/div[2]/div/div[2]/div',
          ]),
        )
        await page.waitForTimeout(20000)
        await page.waitForTimeout(2000)
        await browser.close()
        resolve()
      } else {
        await browser.close()
        resolve()
      }
    })
  } catch (error) {
    console.log('object :>> ', error)
    return null
  }
}

const postContentProcessItem = async (page, date, time, contentType) => {
  return new Promise(async (resolve) => {
    console.log('pageName :>> ', page.name)
    const query = {
      $and: [
        { $or: [{ contentType: 'img' }, { contentType: 'album' }] },
        { tags: { $all: page.tags } },
        { finished: true, isReuse: true, type: page.type },
      ],
    }

    console.log('query :>> ', query)
    const contentData = await ContentDataModel.find(query).sort({
      createdAt: -1,
    })
    const random = Math.floor(Math.random() * contentData.length)
    const content = contentData[random]
    console.log('content :>> ', content)
    const postResult = await FBHandler.postContentScheduleMainNew(
      content,
      page,
      date,
      time,
    )
    resolve(postResult)
  })
}

class ContentController extends BaseController {
  static async listContent(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin', 'user'])
      const result = await ContentDataModel.find().sort({
        createdAt: -1,
      })

      return result
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async post(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const typeParams = req.params.type
      const dirDate = getDirDirDate()
      const dir = await mkDir(`public/${typeParams}/${dirDate}`)
      const files = await upload(req, res, dir)
      const { name, msg, targetGen, source, type, tags, previous, next } =
        req.body
      const arrTags = tags.split(', ')
      console.log('req.body', req.body)
      const contents = files.map(({ path }) => path)
      const body = {
        name,
        previous,
        next,
        msg,
        targetGen,
        source,
        dir,
        files: contents,
        contentType: getFileType(contents),
        type,
        tags: arrTags,
      }
      console.log('body', body)
      const data = new ContentDataModel(body)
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
      console.log('body :>> ', body)
      const data = await ContentDataModel.findOneAndUpdate(
        { dir: body.dir },
        body,
        {
          returnOriginal: false,
        },
      )
      console.log('data :>> ', data)

      return data
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async edit(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const id = req.params.id

      const contentData = await ContentDataModel.aggregate([
        { $match: { _id: req.params.id } },
      ])
      console.log('contentData :>> ', contentData)

      const orgContentUpload = await uploadOrg(
        req,
        res,
        `${contentData[0].dir}/org`,
      )
      console.log('orgContentUpload', orgContentUpload)
      const { tags } = req.body
      let arrTags = []
      if (tags) arrTags = tags.split(',')
      const orgContent = orgContentUpload.map(({ path }) => path)
      if (orgContent?.length > 0) req.body.orgContent = orgContent
      if (arrTags?.length > 0) req.body.tags = arrTags
      if (req.body.isReuse) req.body.isReuse = req.body.isReuse === 'true'
      const result = await ContentDataModel.findOneAndUpdate(
        { dir: contentData[0].dir },
        req.body,
      )
      return result
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async getContentById(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const id = req.params.id
      const contentData = await ContentDataModel.aggregate([
        { $match: { _id: req.params.id } },
      ])

      return contentData[0]
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async delete(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const id = req.params.id
      const content = await ContentDataModel.findOne({
        _id: id,
      })
      console.log('content :>> ', content)
      if (content.dir) {
        var rimraf = require('rimraf')
        rimraf.sync(content.dir)
      }
      const result = await ContentDataModel.findOneAndDelete({ _id: id })

      return result
    } catch (error) {
      console.log('error :>> ', error)
      return errHandler.sendError(req, res, error)
    }
  }
  static async postContent(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const id = req.params.id
      const { target, dir } = req.body
      console.log('dir :>> ', dir)
      const result = await postContentMain(dir, target)
      return result
    } catch (error) {
      console.log('error :>> ', error)
      return errHandler.sendError(req, res, error)
    }
  }

  static async randomPostContent(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const pageTarget = await FacebookPageModel.findOne({
        name: 'xxxx',
      })
      const contentData = await ContentDataModel.find().sort({
        createdAt: -1,
      })
      const random = Math.floor(Math.random() * contentData.length)
      console.log(pageTarget)
      console.log(contentData[random]._id)

      const post = await postContentMain(contentData[random]._id, [
        pageTarget._id,
      ])
        .then(() => {
          return contentData[random]._id
        })
        .catch((res) => {
          console.log('res :>> ', res)
          throw { message: res }
        })
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async getContentDataByPath(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])

      const { src } = req.body
      const imgPath = `${src}`
      console.log('imgPath :>> ', imgPath)
      const contents = fs.readFileSync(imgPath, {
        encoding: 'base64',
      })
      return contents
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async postContentScheduleTemp(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const {
        pageTargetArr,
        contentDateCount,
        originalDateSchedule,
        contentType,
      } = req.body
      let query = {}
      if (contentType) query.contentType = contentType
      const num = mapTime.length
      pageTargetArr.map(async (target, ptIndex) => {
        console.log('target :>> ', target)
        if (ptIndex > 0)
          await delay(num * (ptIndex + 2) * contentDateCount * 8000)
        for (let dateIndex = 0; dateIndex < contentDateCount; dateIndex++) {
          console.log('dateIndex :>> ', dateIndex)
          await delay(dateIndex * num * 7000)
          for (let index = 0; index < num; index++) {
            await delay((index + 1) * 5000)
            const contentData = await ContentDataModel.find(query).sort({
              createdAt: -1,
            })
            const random = Math.floor(Math.random() * contentData.length)
            console.log(contentData[random]._id)
            console.log('index :>> ', index)
            console.log('mapTime :>> ', mapTime[index])
            postContentScheduleMain(
              originalDateSchedule,
              contentData[random],
              target.id,
              mapTime[index],
              dateIndex,
            )
          }
        }
      })

      return num
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async postContentSchedule(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const {
        pageTargetArr,
        contentDateCount,
        originalDateSchedule,
        mapTime,
        contentType,
      } = req.body
      console.log('req.body :>> ', req.body)
      const dateList = await FBHandler.getDateList(
        originalDateSchedule,
        contentDateCount,
      )
      console.log('dateList :>> ', dateList)
      for (const [pageIndex, page] of pageTargetArr.entries()) {
        // console.log('page :>> ', page.name)
        for (const [dateIndex, date] of dateList.entries()) {
          // console.log('date :>> ', date)
          for (const [timeIndex, time] of mapTime.entries()) {
            // console.log('time :>> ', time)
            const postResult = await postContentProcessItem(
              page,
              date,
              time,
              contentType,
            )
          }
        }
      }

      return req.body
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async updateVideoDuration(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const type = req.params.type
      console.log('type :>> ', type)
      const contentList = await ContentDataModel.find({
        contentType: 'reel', //reel, video
        duration: null,
        finished: true,
        isError: false,
        type,
      })
      for (let dateIndex = 0; dateIndex < contentList.length; dateIndex++) {
        console.log('file :>> ', contentList[dateIndex].files[0])
        const dir = contentList[dateIndex].files[0]
        const dur = await utilHandler.getVideoDurationFFmpeg(dir)
        console.log('dur :>> ', dur)
        await ContentDataModel.findOneAndUpdate(
          { dir: contentList[dateIndex].dir },
          { duration: dur },
        )
      }
      console.log('contentList :>> ', contentList.length)

      return contentList
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async updateVideoCutting(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const type = req.params.type
      console.log('type :>> ', type)
      const contentList = await ContentDataModel.find({
        contentType: 'reel', //reel, video
        duration: { $gte: 29 },
        finished: true,
        isError: false,
        type,
      })
      console.log('contentList :>> ', contentList.length)
      for (let dateIndex = 0; dateIndex < contentList.length; dateIndex++) {
        console.log('file :>> ', contentList[dateIndex].files[0])
        const dir = contentList[dateIndex].dir
        const filePath = contentList[dateIndex].files[0]
        const path = await utilHandler.cutVideoFFmpeg(
          dir,
          filePath,
          '00:00:00',
          '00:00:29',
        )
        console.log('outputPath :>> ', path)
        await ContentDataModel.findOneAndUpdate({ dir }, { shortVideo: [path] })
      }
      console.log('contentList :>> ', contentList.length)

      return contentList
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
}

module.exports = ContentController
