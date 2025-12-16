const CloneContentDataModel = require('@models/cloneContentData')
const FacebookPageCloneTargetModel = require('@models/facebookPageCloneTarget')
const FacebookPageModel = require('@models/facebookPage')
const FacebookAccountModel = require('@models/facebookAccount')
const BaseController = require('@controllers/BaseController')
const ErrorHandler = require('@utils/ErrorHandler')
const UtilHandler = require('@utils/UtilHandler')
const UtilIGHandler = require('@utils/UtilIGHandler')
const UtilTikTokHandler = require('@utils/UtilTikTokHandler')
const UtilPinterestHandler = require('@utils/UtilPinterestHandler')
const FacebookBotHandler = require('@utils/FacebookBotHandler')

const FBHandler = new FacebookBotHandler()
const errHandler = new ErrorHandler()
const utilHandler = new UtilHandler()
const utilIGHandler = new UtilIGHandler()
const utilTikTokHandler = new UtilTikTokHandler()
const utilPinterestHandler = new UtilPinterestHandler()
const multer = require('multer')
const fs = require('fs')
const mkdirp = require('mkdirp')
const playwright = require('playwright')
const browserType = 'chromium'
const { chromium } = require('playwright')
const browserTimeOut = 60 * 1000
const delay = (time) => {
  return new Promise((resolve) => setTimeout(resolve, time))
}
const textsToRemove = [
  'more\n',
  'See translation',
  '#สาวสวย',
  '#สาวมัธยม',
  '#สาวบัญชี',
  '#นักเรียน',
  '#สาวมหาลัย',
  '#สาวแว่น',
  'ผิด \n 🥹 \n ',
  'ผิด \n',
  '#แบบทดสอบจิตใจ',
  '💥มองหาวาร์ปป👇👇 \n',
  ' ❤️ \n',
  ' . \n',
  ' 💥',
  '❤️ mssg.me/nnnkx2',
  '❤️ shorturl.asia/8hwO2',
  '💥วาร์ปป ',
  'มองหาวาร์ปป mssg.me/nnnkx2.',
]
const beginTexts = [
  'วาร์ป',
  'ลิ้งค์',
  'Shopee:',
  'https://s.shopee.co',
  '📍',
  '\n.\n.',
  ' 💘\n-\n',
  'No problem!',
  '#cats_of_lovee',
  '#cat',
  '#黒猫',
  '#blackcat',
  '.....',
  '\n . \n .',
  '#AI',
  '#กีฬา',
  '🥰..',
  '..',
]
const removeMultipleTexts = (str, textsToRemove) => {
  textsToRemove.forEach((text) => {
    str = str.replace(new RegExp(text, 'g'), '')
  })
  return str
}
const extractVisibleText = (input, beginTexts) => {
  let earliestIndex = input.length
  for (const text of beginTexts) {
    const index = input.indexOf(text)
    if (index !== -1 && index < earliestIndex) {
      earliestIndex = index
    }
  }
  if (earliestIndex !== input.length) {
    return input.slice(0, earliestIndex).trim()
  }
  return input.trim()
}
const getPostMessage = (page, xpathExpression) => {
  return new Promise(async (resolve, reject) => {
    try {
      await page.waitForSelector(xpathExpression)
      const result = await page.evaluate((xpathExpression) => {
        const extractTextWithEmoji = (element) => {
          if (!element) return null

          const duplicateText = []
          const aLElement = Array.from(element.querySelectorAll('[dir="auto"]'))
          aLElement.map((childLine) => {
            const result = Array.from(childLine.childNodes)
              .map((node) => {
                if (node.nodeType === Node.TEXT_NODE) {
                  return node.textContent.trim()
                } else if (
                  node.nodeType === Node.ELEMENT_NODE &&
                  node.tagName === 'SPAN'
                ) {
                  const img = node.querySelector('img')
                  if (img) {
                    return img.getAttribute('alt')
                  }
                }
                return ''
              })
              .join('')
            duplicateText.push(result)
          })
          const finalText = duplicateText
            .filter((text) => text.trim() !== '')
            .join(' \n ')
            .trim()
          return finalText
        }
        const xpathResult = document.evaluate(
          xpathExpression,
          document,
          null,
          XPathResult.FIRST_ORDERED_NODE_TYPE,
          null,
        )

        const element = xpathResult.singleNodeValue
        return extractTextWithEmoji(element)
      }, xpathExpression)
      console.log('result :>> ', result)
      const textRemoveLink = extractVisibleText(result, beginTexts)
      console.log('textRemoveLink :>> ', textRemoveLink)
      const textProcess = removeMultipleTexts(textRemoveLink, textsToRemove)
      console.log('textProcess :>> ', textProcess)
      resolve(textProcess)
    } catch (error) {
      console.error('Error in getInfoByLink:', error)
      reject(error)
    }
  })
}
const getPostInfo = (page) => {
  return new Promise(async (resolve, reject) => {
    try {
      let message = ''
      let like = 0
      let msg = ''
      let likeLocate = ''
      let firstCommentMsg = ''
      let firstCommentMsgOther = ''
      const msgPath = await utilHandler.getXPathValid(page, [
        '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[13]/div/div/div[3]/div[1]/div/div/div',
        '//html/body/div[1]/div/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[13]/div/div/div[3]/div[1]/div/div',
        '//html/body/div[1]/div/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[3]/div[1]/div/div',
        '//html/body/div[1]/div/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[3]/blockquote/span/div[1]',
        '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[13]/div/div/div[3]/div[1]/div/div',
        '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[3]/div[1]/div/div',
      ])
      const likePath = await utilHandler.getXPathValid(page, [
        '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[5]/div/div/div[1]/div/div[1]/div/div[1]/div/span/div/span[2]/span/span',
        '//html/body/div[1]/div/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[13]/div/div/div[4]/div/div/div[1]/div/div[1]/div/div[1]/div/span/div/span[1]/span/span',
        '//html/body/div[1]/div/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[13]/div/div/div[4]/div/div/div[1]/div/div[1]/div/div[1]/div/span/div/span[2]/span/span',
        '//html/body/div[1]/div/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[4]/div/div/div[1]/div/div[1]/div/div[1]/div/span/div/span[2]/span/span',
        '//html/body/div[1]/div/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[13]/div/div/div[4]/div/div/div[1]/div/div[1]/div/div[1]/div/span/div/span[2]/span/span',
        '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[13]/div/div/div[4]/div/div/div[1]/div/div[1]/div/div[1]/span[2]/div/span[2]/span/span',
        '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[13]/div/div/div[4]/div/div/div[1]/div/div[1]/div/div[1]/div/span/div/span[2]/span/span',
        '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[4]/div/div/div[1]/div/div[1]/div/div[1]/div/span/div/span[2]/span/span',
      ])
      const firstComment = await utilHandler.getXPathValid(page, [
        '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[5]/div/div/div[2]/div[3]/div[1]/div/div/div/div[1]/div/div[2]/div[1]/div[1]/div/div/div/span/div/div',
      ])
      if (msgPath) {
        message = await getPostMessage(page, msgPath)
      }
      if (likePath) {
        likeLocate = await page.$(likePath)
        const likeText = await likeLocate.textContent()
        const likeNumber = await utilHandler.textToNumber(likeText || 0)
        like = likeNumber
      }
      if (firstComment) {
        const firstCommentSeeMore = await utilHandler.getXPathValid(page, [
          '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[13]/div/div/div[4]/div/div/div[2]/div[3]/div[1]/div/div[1]/div/div[2]/div[1]/div[1]/div/div/div[2]/span/div/div[4]/div',
          '//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div[2]/div/div/div/div[1]/div[4]/div/div[2]/div/div[1]/div/div[2]/div[1]/div[1]/div/div/div[2]/span/div/div[4]/div',
        ])
        if (firstCommentSeeMore) await page.click(firstCommentSeeMore)

        const firstCommentLocate = await page.$(firstComment)
        const firstCommentText = await firstCommentLocate.textContent()

        const firstCommentMsgPath = await utilHandler.getXPathValid(page, [
          '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[5]/div/div/div[2]/div[3]/div[1]/div/div/div/div[1]/div/div[2]/div[1]/div[1]/div/div/div/span/div/div',
        ])
        if (firstCommentMsgPath) {
          // const firstCommentMsgLocate = await page.$(firstCommentMsgPath)
          if (firstCommentText == 'Author' || firstCommentText == 'ผู้เขียน') {
            // firstCommentMsg = await firstCommentMsgLocate.textContent()
            firstCommentMsg = await getPostMessage(page, firstCommentMsgPath)
          } else {
            // firstCommentMsgOther = await firstCommentMsgLocate.textContent()
            firstCommentMsgOther = await getPostMessage(
              page,
              firstCommentMsgPath,
            )
          }
        }
      }

      resolve({ message, like, firstCommentMsg, firstCommentMsgOther })
    } catch (error) {
      console.error('Error in getInfoByLink:', error)
      reject(error)
    }
  })
}

const getPostPhotoInfo = (page) => {
  return new Promise(async (resolve, reject) => {
    try {
      let message = ''
      let like = 0
      let msg = ''
      let likeLocate = ''
      let firstCommentMsg = ''
      let firstCommentMsgOther = ''
      const msgPath = await utilHandler.getXPathValid(page, [
        '//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div[2]/div/div/div/div[1]/div[1]/div[1]/div[2]',
        '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[13]/div/div/div[3]/div[1]/div/div',
        '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[13]/div/div/div[3]/div[1]/div',
      ])
      const likePath = await utilHandler.getXPathValid(page, [
        '//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div[2]/div/div/div/div[1]/div[2]/div/div[1]/div/div[1]/div/span/div/span[2]/span/span',
        '//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div[2]/div/div/div/div[1]/div[2]/div/div[1]/div/div[1]/span[2]/div/span[1]/span/span',
        '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[13]/div/div/div[4]/div/div/div[1]/div/div[1]/div/div[1]/div/span/div/span[2]/span/span',
        '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[13]/div/div/div[4]/div/div/div[1]/div/div[1]/div/div[1]/div/span/div/span[2]',
      ])
      const firstComment = await utilHandler.getXPathValid(page, [
        '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[5]/div/div/div[2]/div[3]/div[1]/div/div/div/div[1]/div/div[2]/div[1]/div[1]/div/div/div/span/div/div',
        '//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div[2]/div/div/div/div[1]/div[4]/div/div[2]/div/div[1]/div/div[2]/div[1]/div[1]/div/div/div[1]',
      ])
      if (msgPath) {
        message = await getPostMessage(page, msgPath)
      }
      if (likePath) {
        likeLocate = await page.$(likePath)
        const likeText = await likeLocate.textContent()
        const likeNumber = await utilHandler.textToNumber(likeText || 0)
        like = likeNumber
      }
      if (firstComment) {
        const firstCommentSeeMore = await utilHandler.getXPathValid(page, [
          '//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div[2]/div/div/div/div[1]/div[4]/div/div[2]/div/div[1]/div/div[2]/div[1]/div[1]/div/div/div[2]/span/div/div[4]/div',
        ])
        if (firstCommentSeeMore) await page.click(firstCommentSeeMore)

        const firstCommentLocate = await page.$(firstComment)
        const firstCommentText = await firstCommentLocate.textContent()

        const firstCommentMsgPath = await utilHandler.getXPathValid(page, [
          '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[5]/div/div/div[2]/div[3]/div[1]/div/div/div/div[1]/div/div[2]/div[1]/div[1]/div/div/div/span/div/div',
          '//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div[2]/div/div/div/div[1]/div[4]/div/div[2]/div/div[1]/div/div[2]/div[1]/div[1]/div/div/div[1]',
        ])
        if (firstCommentMsgPath) {
          if (firstCommentText == 'Author' || firstCommentText == 'ผู้เขียน') {
            firstCommentMsg = await getPostMessage(page, firstCommentMsgPath)
          } else {
            firstCommentMsgOther = await getPostMessage(
              page,
              firstCommentMsgPath,
            )
          }
        }
      }

      resolve({ message, like, firstCommentMsg, firstCommentMsgOther })
    } catch (error) {
      console.error('Error in getInfoByLink:', error)
      reject(error)
    }
  })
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
const loginHandler = (pageShortName) => {
  return new Promise(async (resolve, reject) => {
    const browser = await chromium.launch({
      headless: false,
      executablePath: process.env.executablePath,
    })
    try {
      const online = await utilHandler.checkInternet()
      if (!online) throw 'checkInternet error'
      let page = ''
      const pageDetail = await FacebookPageCloneTargetModel.findOne({
        shortName: pageShortName,
      })
      const context = await browser.newContext()
      context.setDefaultTimeout(browserTimeOut)
      const account = await FacebookAccountModel.findOne({
        facebookId: pageDetail.accountCloneFacebookId,
      })
      console.log('account :>> ', account)
      switch (pageDetail.platform) {
        case 'IG':
          page = await utilIGHandler.loginIg(account, context)
          break
        case 'TikTok':
          page = await utilTikTokHandler.loginTiktok(account, context)
          await page.waitForTimeout(1000)
          await page.goto('https://www.tiktok.com/')
          break
        case 'Pinterest':
          page = await utilPinterestHandler.loginPinterest(account, context)
          await page.waitForTimeout(1000)
          await page.goto('https://www.pinterest.com')
          break
        default:
          page = await utilHandler.facebookLogin(account, context, false)
          break
      }
      resolve({ browser, page })
    } catch (error) {
      console.log('object :>> ', error)
      return reject(error)
    }
  })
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
      ]
      if (shortName) {
        cookies.push({
          name: 'i_user',
          value: shortName,
          path: '/',
          domain: '.facebook.com',
        })
      }
      context.addCookies(cookies)
      const page = await context.newPage()
      resolve(page)
    })
  } catch (error) {
    console.log('object :>> ', error)
    return null
  }
}

const postContentMain = async (link, target, targetType) => {
  const browser = await playwright[browserType].launch({
    headless: false,
  })
  const context = await browser.newContext()
  context.setDefaultTimeout(browserTimeOut)
  return new Promise(async (resolve, reject) => {
    try {
      let page
      const contentData = await CloneContentDataModel.findOne({ link })
      if (targetType === 'page') {
        const pageTarget = await FacebookPageModel.findOne({ _id: target })
        const account = await FacebookAccountModel.findOne({
          _id: pageTarget.accountOwnerId,
        })
        page = await facebookLogin(account, pageTarget.shortName, context)
      } else {
        const facebookAcc = await FacebookAccountModel.findOne({ _id: target })
        page = await facebookLogin(facebookAcc, null, context)
      }
      await page.goto('https://web.facebook.com/')
      const postRes = await FBHandler.facebookPost(page, contentData, 'clone')
      console.log('postRes :>> ', postRes)
      // await page.waitForTimeout(1500)
      // const pageUpdate = await FacebookPageModel.findOneAndUpdate(
      //   { _id: pageTarget._id },
      //   { $push: { contentPost: contentData.dir } },
      //   { new: true },
      // )
      // const contentUpdate = await CloneContentDataModel.findOneAndUpdate(
      //   { _id: contentData.id },
      //   { $push: { pagePost: pageTarget.name } },
      //   { new: true },
      // )
      // console.log('pageUpdate :>> ', pageUpdate)
      // console.log('contentUpdate :>> ', contentUpdate)
      await browser.close()
      resolve()
    } catch (error) {
      await browser.close()
      console.log('object :>> ', error)
      reject(error)
    }
  })
}

const mkDir = (dir) => {
  return new Promise(async (resolve, reject) => {
    try {
      const timeSt = Date.now()
      const isDirExist = fs.existsSync(`${dir}/${timeSt}`)
      if (!isDirExist) {
        await mkdirp.sync(`${dir}/${timeSt}`)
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
const getLinkType = (link) => {
  if (link.includes('/reel') || link.includes('/video')) return 'reel' //if i tiktok platform video can contain over 90 s'
  if (link.includes('/videos')) return 'video'
  if (link.includes('/photo')) return 'album'
  return ''
}

const initCloneContent = (data, links) => {
  return new Promise(async (resolve, reject) => {
    let outputArr = []
    try {
      await Promise.all(
        links.map(async (link, index) => {
          const contentType = getLinkType(link)
          const result = await CloneContentDataModel.findOneAndUpdate(
            { link },
            {
              pageName: data.name,
              link,
              contentType,
              pageShortName: data.shortName,
              type: data.type,
              targetGen: data.targetGen,
              platform: data.platform,
              tier: data.tier || 'Low',
            },
            {
              upsert: true,
              returnOriginal: false,
            },
          )
          outputArr.push(result)
        }),
      )
      resolve(outputArr)
    } catch (error) {
      console.log('error', error)
      reject(error)
    }
  })
}

const dowloadCloneContent = (page, pageDetail, content) => {
  let data = {}
  const files = []
  let countContent = 0
  return new Promise(async (resolve, reject) => {
    try {
      const imageParentDiv = await page.locator(
        await utilHandler.getXPathValid(page, [
          '//html/body/div[1]/div/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[13]/div/div/div[3]/div[2]/div[1]/div/div/div',
          '//html/body/div[1]/div/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[13]/div/div/div[3]/div[2]/div[1]',
          '//html/body/div[1]/div/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[3]/div[3]/div[1]/div/div',
          '//html/body/div[1]/div/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[13]/div/div/div[3]/div/div[1]/div/div/div', // imgs only no msg
          '//html/body/div[1]/div/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[13]/div/div/div[3]/div/div[1]', // img only no msg
          '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[13]/div/div/div[3]/div[3]/div[1]', // trans
          '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[13]/div/div/div[3]/div[2]/div[1]', // img only
          '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[13]/div/div/div[3]/div/div[1]',
          '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[3]/div[2]/div[1]',
        ]),
      )

      await imageParentDiv.waitFor({ state: 'visible' }).catch((error) => {
        console.error('Caught error:', error)
      })
      const imgHref = await imageParentDiv.locator('a')
      const imgHrefCount = await imgHref.count()
      const dirDate = getDirDirDate()
      console.log('imgHrefCount :>> ', imgHrefCount)
      if (imgHrefCount > 1 && imgHrefCount <= 20) {
        console.log('=== Multiple ===')
        const dir = await mkDir(
          `public/Facebook/album/${pageDetail.type}/${content.pageShortName}/${dirDate}`,
        )
        // const dir = await mkDir(`public/${pageDetail.type}/${dirDate}`)
        data.dir = dir
        countContent = imgHrefCount
        const divArray = []
        const divLinkArray = []
        for (let i = 0; i < imgHrefCount; i++) {
          const childHTML = await imgHref
            .nth(i)
            .evaluate((node) => node.outerHTML)
          divArray.push(childHTML)
          const link = await utilHandler.stringBetweenStrings(
            `href="`,
            `" role="link"`,
            childHTML,
          )
          const isLink =
            link.includes('https://web.facebook.com/') ||
            link.includes('https://www.facebook.com/')
          if (isLink) {
            divLinkArray.push(link)
          } else if (link.substring(1, 6) === 'photo') {
            divLinkArray.push(`https://www.facebook.com/${link}`)
          }
        }
        data.linkFiles = divLinkArray
        data.contentType = 'album'
        const contConntentHint = await utilHandler.extractRemainingItems(
          divArray.pop(),
        )

        console.log('contConntentHint :>> ', contConntentHint)
        if (contConntentHint) countContent = imgHrefCount + contConntentHint - 1
        console.log('countContent :>> ', countContent)
        if (divLinkArray.length != countContent) {
          for (let i = 1; i < contConntentHint; i++) {
            divLinkArray.push('')
          }
        }

        if (divLinkArray.length > 5) {
          console.log('<<<<<<<<<divLinkArray :>> >>>>>>>>>')
          console.log('<<<<<<<<<divLinkArray :>> >>>>>>>>>')
        }

        console.log('divLinkArray :>> ', divLinkArray)
        for (const [index, link] of divLinkArray.entries()) {
          try {
            console.log('Index :>> ', index)
            if (divLinkArray.length <= 5) {
              await page.goto(link)
            } else if (index == 0) {
              imgHref.first().click()
            } else {
              const nextPhotoXpath =
                "//div[@role = 'button' and  (@aria-label='รูปภาพถัดไป' or @aria-label='Next photo')]"
              await page.hover(nextPhotoXpath)
              await page.waitForTimeout(1000)
              await page.click(
                await FBHandler.getXPathValid(page, [nextPhotoXpath]),
              )
            }
            await page.waitForLoadState('load')
            await page.waitForTimeout(2000)
            const file = await utilHandler
              .dowloadImg(page, dir)
              .catch((err) => {
                console.log('dowloadCloneContent err:1>> ', err)
                reject(dir)
              })
            files.push(file)
          } catch (error) {
            console.log('dowloadCloneContent error:2>> ', error)
            reject(dir)
          }
        }
        // await delay((divLinkArray.length + 1) * 10000)
        data.files = files
        resolve(data)
      } else if (imgHrefCount) {
        console.log('=== Single ===')
        const dir = await mkDir(
          `public/Facebook/photo/${pageDetail.type}/${content.pageShortName}/${dirDate}`,
        )
        // const dir = await mkDir(`public/${pageDetail.type}/${dirDate}`)
        data.dir = dir
        await imgHref.first().click()
        await page.waitForLoadState('load')
        await page.waitForTimeout(5000)
        const file = await utilHandler.dowloadImg(page, dir)
        files.push(file)
        data.files = files
        data.contentType = 'img'
        resolve(data)
      } else {
        console.log('=== Share Or Msg ===')
        // await page.waitForLoadState('load')
        // data.contentType = 'msg'
        reject()
      }
    } catch (error) {
      reject(error)
    }
  })
}

const dowloadCloneContentPhoto = (page, pageDetail, content) => {
  let data = {}
  const files = []
  let countContent = 0
  return new Promise(async (resolve, reject) => {
    try {
      console.log('=== Single ===')
      const dirDate = getDirDirDate()
      // const dir = await mkDir(`public/${pageDetail.type}/${dirDate}`)
      const dir = await mkDir(
        `public/Facebook/photo/${pageDetail.type}/${content.pageShortName}/${dirDate}`,
      )
      data.dir = dir
      await page.waitForTimeout(2000)
      const file = await utilHandler.dowloadImg(page, dir)
      files.push(file)
      data.files = files
      data.contentType = 'img'
      resolve(data)
    } catch (error) {
      reject(error)
    }
  })
}

const dowloadCloneContentMain = async (page, content) => {
  return new Promise(async (resolve) => {
    let dir = ''
    const pageDetail = await FacebookPageCloneTargetModel.findOne({
      shortName: content.pageShortName,
    })
    try {
      console.log('content.link :>> ', content.link)
      const isVideo =
        content.link.includes('watch') || content.link.includes('videos')
      const isReel = content.link.includes('reel')
      const isPhoto = content.link.includes('photo')
      if (isVideo) {
        const result = await CloneContentDataModel.findOneAndUpdate(
          { link: content.link },
          {
            contentType: 'video',
            isRequireRecheck: true,
          },
          {
            returnOriginal: false,
          },
        )
        console.log('result :>> ', result)
        resolve(result)
      } else if (isReel) {
        const isIncludeUrl = content.link.includes('facebook.com')
        const url = isIncludeUrl
          ? content.link
          : `https://www.facebook.com/${content.link}`
        await page.goto(url, {
          waitUntil: 'domcontentloaded',
        })
        await page.waitForTimeout(5000)
        await utilHandler.hindXpath(page)
        const postInfo = await getReelInfoFacebook(page)
        console.log('postInfo :>> ', postInfo)
        const dataReturn = await dowloadCloneContentReelFacebook(
          page,
          pageDetail,
          content,
        ).catch(async (tDir) => {
          const result = await CloneContentDataModel.findOneAndUpdate(
            { link: content.link },
            {
              isRequireRecheck: true,
              finished: false,
              platform: 'Facebook',
            },
            {
              returnOriginal: false,
            },
          )
          console.log('result :>> ', result)
          resolve(result)
        })
        console.log('dataReturn :>> ', dataReturn)
        if (dataReturn) {
          const result = await CloneContentDataModel.findOneAndUpdate(
            { link: content.link },
            {
              dir: dataReturn.dir,
              linkFiles: dataReturn.linkFiles,
              files: dataReturn.files,
              cover: dataReturn.cover,
              quality: dataReturn.quality,
              msg: postInfo.message,
              like: postInfo.like,
              firstCommentMsg: postInfo.firstCommentMsg,
              contentType: 'reel',
              finished: true,
              platform: 'Facebook',
            },
            {
              returnOriginal: false,
            },
          )
          console.log('result :>> ', result)
          resolve(result)
        } else {
          resolve(dataReturn)
        }
      } else if (isPhoto) {
        await page.goto(content.link)
        await page.waitForLoadState('load')
        await utilHandler.hindXpath(page)
        const postInfo = await getPostPhotoInfo(page)
        console.log('postInfo :>> ', postInfo)
        if (postInfo.like >= 0) {
          const dataReturn = await dowloadCloneContentPhoto(
            page,
            pageDetail,
            content,
          ).catch((tDir) => {
            dir = tDir
            throw dir
          })
          if (postInfo) {
            const result = await CloneContentDataModel.findOneAndUpdate(
              { link: content.link },
              {
                dir: dataReturn.dir,
                linkFiles: dataReturn.linkFiles,
                files: dataReturn.files,
                msg: postInfo.message,
                like: postInfo.like,
                firstCommentMsg: postInfo.firstCommentMsg,
                contentType: dataReturn.contentType,
                finished: true,
                platform: 'Facebook',
              },
              {
                returnOriginal: false,
              },
            )
            console.log('result :>> ', result)
            resolve(result)
          }
        }
      } else {
        console.log('content.link :>> ', content.link)
        await page.goto(content.link)
        await page.waitForLoadState('load')
        const modalDivXpath = await utilHandler.getXPathValid(page, [
          '//html/body/div[1]/div/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div',
          '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div',
        ])
        if (modalDivXpath) {
          const modalDiv = await page.locator(modalDivXpath)
          await modalDiv.waitFor({ state: 'visible' })
        }
        const postInfo = await getPostInfo(page)
        console.log('postInfo :>> ', postInfo)
        if (postInfo.like >= 0) {
          const dataReturn = await dowloadCloneContent(
            page,
            pageDetail,
            content,
          ).catch(async (tDir) => {
            dir = tDir
            const result = await CloneContentDataModel.findOneAndUpdate(
              { link: content.link },
              {
                dir,
                isError: true,
                finished: false,
              },
              {
                returnOriginal: false,
              },
            )
            console.log('result :>> ', result)
            resolve(result)
          })
          if (postInfo && dataReturn?.dir) {
            const result = await CloneContentDataModel.findOneAndUpdate(
              { link: content.link },
              {
                dir: dataReturn.dir,
                linkFiles: dataReturn.linkFiles,
                files: dataReturn.files,
                msg: postInfo.message,
                like: postInfo.like,
                firstCommentMsg: postInfo.firstCommentMsg,
                firstCommentMsgOther: postInfo.firstCommentMsgOther,
                contentType: dataReturn.contentType,
                finished: true,
                platform: 'Facebook',
              },
              {
                returnOriginal: false,
              },
            )
            console.log('result :>> ', result)
            resolve(result)
          }
        }
      }
    } catch (error) {
      console.log('error :>> ', error)
      const result = await CloneContentDataModel.findOneAndUpdate(
        { link: content.link },
        {
          dir: dir,
          finished: false,
          isError: true,
        },
        {
          returnOriginal: false,
        },
      )
      console.log('result :>> ', result)
      console.log('errorx :>> ', error)
      resolve(result)
    }
  })
}

const getPostMessageIG = (page, xpathExpression) => {
  return new Promise(async (resolve, reject) => {
    try {
      await page.waitForSelector(xpathExpression)
      const msg = await page.$(xpathExpression)
      const message = msg ? await msg.innerText() : '-'

      console.log('message :>> ', message)
      const textRemoveLink = extractVisibleText(message, beginTexts)
      const textProcess = removeMultipleTexts(textRemoveLink, textsToRemove)
      console.log('textProcess :>> ', textProcess)

      resolve(textProcess)
    } catch (error) {
      console.error('Error in getInfoByLink:', error)
      reject(error)
    }
  })
}

const getReelInfoFacebook = (page) => {
  return new Promise(async (resolve, reject) => {
    try {
      let message = ''
      let like = 0
      let likeLocate = ''
      await page.waitForTimeout(2000)
      const msgPath = await utilHandler.getXPathValid(page, [
        '//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div/div[1]/div/div[2]/div/div/div[2]/div/div[1]/div/div[1]/div[1]/div[2]/div/div[1]/span',
        '//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div/div[1]/div/div[2]/div/div/div/div[1]/div/div/div/div[1]/div[1]/div/div/div/div/div/div/div/div/div[4]/div/div[2]/div[3]/div/div[1]/span/div',
      ])
      const likePath = await utilHandler.getXPathValid(page, [
        '//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div/div[1]/div/div[2]/div/div/div[1]/div[1]/div[1]/div/div/div[2]/div/div/div/div/div/div[1]/div/div[1]/div/div[1]/div/div[2]/div/span/span',
        '//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div/div[1]/div/div[2]/div/div/div/div[1]/div/div/div/div[2]/div/div/div/div/div/div[1]/div/div[1]/div/div[1]/div/div[2]/div/span/span',
      ])

      if (msgPath) {
        message = await getPostMessageIG(page, msgPath)
      }
      if (likePath) {
        likeLocate = await page.$(likePath)
        const likeText = await likeLocate.textContent()
        const likeNumber = await utilHandler.textToNumber(likeText || 0)
        like = likeNumber
      }
      resolve({ message, like })
    } catch (error) {
      console.error('Error in getInfoByLink:', error)
      reject(error)
    }
  })
}

const dowloadCloneContentReelIG = async (page, pageDetail, content) => {
  let data = {}
  const files = []
  const dirDate = getDirDirDate()
  // const dir = await mkDir(`public/reel/${pageDetail.type}/${dirDate}`)
  const dir = await mkDir(`public/${content.platform}/${content.pageShortName}`)
  return new Promise(async (resolve, reject) => {
    try {
      console.log('=== Download Reel ===')
      data.dir = dir
      await page.waitForTimeout(2000)
      const { file, cover, quality } = await utilIGHandler.downloadReel(
        page,
        content.link,
        dir,
        'ig',
      )
      console.log('file :>> ', file)
      files.push(file)
      data.files = files
      data.cover = cover
      data.quality = quality
      data.contentType = 'reel'

      resolve(data)
    } catch (error) {
      reject(dir)
    }
  })
}

const dowloadCloneContentReelFacebook = async (page, pageDetail, content) => {
  let data = {}
  const files = []
  const dirDate = getDirDirDate()
  const dir = await mkDir(
    `public/Facebook/reel/${pageDetail.type}/${content.pageShortName}/${dirDate}`,
  )
  return new Promise(async (resolve, reject) => {
    try {
      console.log('=== Download Reel ===')
      data.dir = dir
      await page.waitForTimeout(2000)
      const isIncludeUrl = content.link.includes('facebook.com')
      const url = isIncludeUrl
        ? content.link
        : `https://www.facebook.com/${content.link}`
      const { file, cover, quality } = await utilIGHandler.downloadReel(
        page,
        url,
        dir,
        'facebook',
      )
      console.log('file :>> ', file)
      files.push(file)
      data.files = files
      data.cover = cover
      data.quality = quality
      data.contentType = 'reel'

      resolve(data)
    } catch (error) {
      console.log('error :>> ', error)
      var rimraf = require('rimraf')
      rimraf.sync(dir)
      reject(dir)
    }
  })
}

const dowloadCloneContentIGMain = async (page, content) => {
  return new Promise(async (resolve) => {
    let dir = ''
    const pageDetail = await FacebookPageCloneTargetModel.findOne({
      shortName: content.pageShortName,
    })
    try {
      const isReel = content.link.includes('reel')
      const isPost = content.link.includes('/p/')
      if (isReel) {
        await page.goto(content.link, { waitUntil: 'domcontentloaded' })
        await page.waitForTimeout(5000)
        const postInfo = await utilIGHandler.getReelInfoIG(page)
        console.log('postInfo :>> ', postInfo)
        const dataReturn = await dowloadCloneContentReelIG(
          page,
          pageDetail,
          content,
        ).catch(async (tDir) => {
          dir = tDir
          const result = await CloneContentDataModel.findOneAndUpdate(
            { link: content.link },
            {
              dir,
              isRequireRecheck: false,
              finished: false,
              platform: 'IG',
            },
            {
              returnOriginal: false,
            },
          )
          console.log('result :>> ', result)
          resolve(result)
        })
        console.log('dataReturn :>> ', dataReturn)
        const result = await CloneContentDataModel.findOneAndUpdate(
          { link: content.link },
          {
            dir: dataReturn.dir,
            linkFiles: dataReturn.linkFiles,
            files: dataReturn.files,
            cover: dataReturn.cover,
            quality: dataReturn.quality,
            displayName: postInfo.displayName,
            msg: postInfo.message,
            like: postInfo.like,
            firstCommentMsg: postInfo.firstCommentMsg,
            contentType: 'reel',
            finished: true,
            platform: 'IG',
            tier: 'Height',
          },
          {
            returnOriginal: false,
          },
        )
        console.log('result :>> ', result)
        resolve(result)
      } else if (isPost) {
        const result = await CloneContentDataModel.findOneAndUpdate(
          { link: content.link },
          {
            dir: dir,
            finished: false,
            contentType: 'img',
          },
          {
            returnOriginal: false,
          },
        )
        resolve(result)
      }
    } catch (error) {
      const result = await CloneContentDataModel.findOneAndUpdate(
        { link: content.link },
        {
          dir: dir,
          finished: false,
          isError: true,
        },
        {
          returnOriginal: false,
        },
      )
      console.log('result :>> ', result)
      console.log('errorx :>> ', error)
      resolve(result)
    }
  })
}

const dowloadCloneContentTikTokMain = async (page, content, index) => {
  return new Promise(async (resolve) => {
    let dir = ''
    const pageDetail = await FacebookPageCloneTargetModel.findOne({
      shortName: content.pageShortName,
    })
    try {
      const contentType = content.contentType
      if (contentType === 'reel') {
        await page.goto(content.link, { waitUntil: 'domcontentloaded' })
        const match = content.link.match(/video\/(\d+)/)
        const vid = match[1]
        const sources = ''
        const dataReturn = await utilTikTokHandler
          .dowloadCloneContentReelTikTokNew(
            page,
            content,
            index,
            pageDetail,
            vid,
          )
          .catch(async (tDir) => {
            sources
            dir = tDir
            const result = await CloneContentDataModel.findOneAndUpdate(
              { link: content.link },
              {
                dir,
                isRequireRecheck: false,
                finished: false,
              },
              {
                returnOriginal: false,
              },
            )
            console.log('result :>> ', result)
            resolve(result)
          })
        console.log('dataReturn :>> ', dataReturn)
        await page.waitForTimeout(5000)
        const postInfo = await utilTikTokHandler.getReelInfoTikTok(page)
        console.log('postInfo :>> ', postInfo)
        const result = await CloneContentDataModel.findOneAndUpdate(
          { link: content.link },
          {
            dir: dataReturn.dir,
            linkFiles: dataReturn.linkFiles,
            files: dataReturn.files,
            quality: dataReturn.quality,
            displayName: postInfo.displayName,
            msg: postInfo.message,
            like: postInfo.like,
            firstCommentMsg: postInfo.firstCommentMsg,
            finished: true,
            isError: false,
            tier: 'Height',
          },
          {
            returnOriginal: false,
          },
        )
        console.log('result :>> ', result)
        const captchaVerify = await page.locator(
          await utilHandler.getXPathValid(page, [
            "//div[contains(@class,'captcha-verify-container') and @role='dialog']",
          ]),
        )
        console.log('captchaVerify :>> ', captchaVerify)
        if (captchaVerify) await page.waitForTimeout(20 * 1000)
        resolve(result)
      } else {
        resolve()
      }
    } catch (error) {
      console.log('error :>> ', error)
      const result = await CloneContentDataModel.findOneAndUpdate(
        { link: content.link },
        {
          dir: dir,
          finished: false,
          isError: true,
        },
        {
          returnOriginal: false,
        },
      )
      console.log('result :>> ', result)
      // console.log('errorx :>> ', error)
      resolve(result)
    }
  })
}

const postContentProcessItem = async (page, date, time, contentType) => {
  return new Promise(async (resolve, reject) => {
    console.log('pageName :>> ', page.name)
    try {
      const query = {
        $and: [
          { $or: [{ contentType: 'img' }, { contentType: 'album' }] },
          { $or: page.type },
          { finished: true, isError: false, isReuse: true },
        ],
      }
      console.log('query :>> ', query)
      const cloneContent = await CloneContentDataModel.find(query).sort({
        createdAt: -1,
      })
      const random = Math.floor(Math.random() * cloneContent.length)
      const content = cloneContent[random]
      console.log('content :>> ', content.dir)
      const postResult = await FBHandler.postContentScheduleMainNew(
        content,
        page,
        date,
        time,
      )
      resolve(postResult)
    } catch (error) {
      reject(error)
    }
  })
}

const updateCountContent = (pageShortName) => {
  return new Promise(async (resolve) => {
    const contentDatas = await CloneContentDataModel.find({
      pageShortName: pageShortName,
      finished: true,
      isError: false,
    })
    console.log('contentDatas :>> ', contentDatas.length)
    await FacebookPageCloneTargetModel.findOneAndUpdate(
      { shortName: pageShortName },
      { countContent: contentDatas.length },
    )
    resolve()
  })
}

class CloneContentController extends BaseController {
  static async listContent(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin', 'user'])
      const result = await CloneContentDataModel.find({})
        .select({
          index: 1,
          dir: 1,
          contentType: 1,
          finished: 1,
          pageName: 1,
          msg: 1,
          type: 1,
          like: 1,
          platform: 1,
          createdAt: 1,
        })
        .sort({
          createdAt: -1,
        })
      // .limit(500)

      return result
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async getContentById(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin', 'user'])
      const id = req.params.id
      const result = await CloneContentDataModel.findOne({
        _id: id,
      })

      return result
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async listContentByType(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin', 'user'])
      const typeParams = req.params.type
      const result = await CloneContentDataModel.find({
        type: typeParams,
      }).sort({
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
      const data = new CloneContentDataModel(body)
      const result = await data.save()

      return result
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async update(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const { body } = req
      console.log('body :>> ', body)
      const link = body.link
      if (body.isError) {
        body.finished = false
      }
      const pageDetail = await FacebookPageCloneTargetModel.findOne({
        name: body.pageName,
      })
      // if (pageDetail.type === body.type) {
      //   body.isTypeOrg = true
      // } else {
      //   body.isTypeOrg = false
      // }
      const data = await CloneContentDataModel.findOneAndUpdate(
        { link },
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
      const cloneConten = await CloneContentDataModel.findOne({
        _id: id,
      })
      console.log('cloneConten :>> ', cloneConten)
      if (cloneConten?.dir) {
        var rimraf = require('rimraf')
        rimraf.sync(cloneConten.dir)
      }
      if (cloneConten?.files?.length > 0) {
        var rimraf = require('rimraf')
        rimraf.sync(cloneConten.files[0])
      }
      const result = await CloneContentDataModel.findOneAndDelete({
        _id: id,
      })
      await updateCountContent(cloneConten.pageShortName)

      return result
    } catch (error) {
      console.log('error :>> ', error)
      return errHandler.sendError(req, res, error)
    }
  }
  static async scrapeLinkByPageShortName(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin', 'user'])
      const pageShortName = req.params.pageShortName
      const amount = req.params.amount || 10
      let links = []
      const pageDetail = await FacebookPageCloneTargetModel.findOne({
        shortName: pageShortName,
      })
      console.log('pageDetail.platform :>> ', pageDetail.platform)
      const { browser, page } = await loginHandler(pageShortName)
      try {
        await page.waitForTimeout(1000)
        if (pageDetail.platform == 'IG') {
          links = await utilIGHandler.scraperLinkIG(
            page,
            pageDetail.link,
            amount,
          )
        } else if (pageDetail.platform == 'TikTok') {
          links = await utilTikTokHandler.scraperLinkTikTok(
            page,
            pageDetail.link,
            amount,
          )
        } else if (pageDetail.platform == 'Pinterest') {
          links = await utilPinterestHandler.scraperLink(
            page,
            pageDetail.link,
            amount,
          )
        } else {
          links = await utilHandler.scraperLink(page, pageDetail.link, amount)
        }

        await browser.close()
        const dataReturn = await initCloneContent(
          pageDetail,
          links.slice(0, amount),
        )
        console.log('links :>> ', links)
        console.log('dataReturn :>> ', dataReturn)
        return dataReturn
      } catch (error) {
        await browser.close()
        throw error
      }
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async scrapeLinkAndInitByPageShortName(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin', 'user'])
      const pageShortName = req.params.pageShortName
      let links = []
      const pageDetail = await FacebookPageCloneTargetModel.findOne({
        shortName: pageShortName,
      })
      console.log('pageDetail.platform :>> ', pageDetail.platform)
      if (pageDetail.platform == 'IG') {
      } else {
        const facebookAccount = await FacebookAccountModel.findOne({
          facebookId: pageDetail.accountCloneFacebookId,
        })
        const browser = await playwright[browserType].launch({
          headless: false,
        })
        const context = await browser.newContext()
        context.setDefaultTimeout(browserTimeOut)
        const page = await utilHandler.facebookLogin(
          facebookAccount,
          context,
          false,
        )
        links = await utilHandler.scraperLinkAndInitLink(
          page,
          pageDetail.link,
          pageDetail,
        )
        await browser.close()
      }

      return dataReturn
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async dowloadContentByType(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin', 'user'])
      const type = req.params.type
      const contentToDowload = await CloneContentDataModel.find({
        type: type,
        finished: false,
      })
      const results = []
      for (const content of contentToDowload) {
        const result = await dowloadCloneContentMain(content)
        results.push(result)
      }
      // console.log('All items processed:', results)

      return results
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async dowloadContentByShortName(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin', 'user'])
      const pageShortName = req.params.pageShortName
      const amount = req.params.amount
      console.log('pageShortName :>> ', pageShortName)
      const contentToDowload = await CloneContentDataModel.find({
        pageShortName: pageShortName,
        finished: false,
        isError: false,
        // isRequireRecheck: false,
      })
        .sort({
          updatedAt: 1,
        })
        .limit(500)
      const results = []
      console.log('contentToDowload count :>> ', contentToDowload.length)
      const { browser, page } = await loginHandler(pageShortName)
      try {
        await page.waitForTimeout(3000)
        for (const [index, content] of contentToDowload.entries()) {
          let result
          switch (content.platform) {
            case 'IG':
              result = await dowloadCloneContentIGMain(page, content).catch(
                (err) => console.log('err :>> ', err),
              )
              results.push(result)
              break
            case 'Pinterest':
              result = await utilPinterestHandler
                .dowloadCloneContentMain(page, content)
                .catch((err) => console.log('err :>> ', err))
              results.push(result)
              break
            case 'TikTok':
              result = await dowloadCloneContentTikTokMain(
                page,
                content,
                index,
              ).catch((err) => console.log('err :>> ', err))
              results.push(result)
              break
            default:
              result = await dowloadCloneContentMain(page, content).catch(
                (err) => console.log('err :>> ', err),
              )
              results.push(result)
              break
          }
        }
        browser.close()
        const contentDatas = await CloneContentDataModel.find({
          pageShortName,
          finished: true,
          isError: false,
        })
        console.log('contentDatas :>> ', contentDatas.length)
        const pageClone = await FacebookPageCloneTargetModel.findOneAndUpdate(
          { shortName: pageShortName },
          { countContent: contentDatas.length },
        )
        console.log('All items processed:', results)
        console.log('pageClone :>> ', pageClone)
        return results
      } catch (error) {
        await browser.close()
        throw error
      }
    } catch (error) {
      console.log('error :>> ', error)
      return errHandler.sendError(req, res, error)
    }
  }
  static async postContent(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const id = req.params.id
      const { target, targetType, link } = req.body
      const result = await postContentMain(link, target, targetType)
      return result
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async postContentScheduleTemp(req, res) {
    const mapTime = [['6', '39']]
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
            await delay((index + 1) * 10000)
            if (target.type) query.type = target.type
            query.finished = true
            console.log('query :>> ', query)
            const contentData = await CloneContentDataModel.find(query).sort({
              createdAt: -1,
            })
            const random = Math.floor(Math.random() * contentData.length)
            console.log(contentData[random]._id)
            console.log('index :>> ', index)
            console.log('mapTime :>> ', mapTime[index])
            try {
              FBHandler.postContentScheduleMain(
                originalDateSchedule,
                contentData[random],
                target.shortName,
                mapTime[index],
                dateIndex,
              )
            } catch (error) {
              console.log('error :>> ', error)
              return
            }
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
      const dateList = await FBHandler.getDateList(
        originalDateSchedule,
        contentDateCount,
      )
      console.log('dateList :>> ', dateList)
      console.log('pageTargetArr :>> ', pageTargetArr)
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
  static async migrateContentByShortName(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin', 'user'])
      const pageShortName = req.params.pageShortName
      const action = req.body.action

      const contentToDowload = await CloneContentDataModel.find({
        // platform: 'IG',
        pageShortName: pageShortName,
        // firstCommentMsg: '👇👇',
        // msg: 'น่ารักจุงเบย🥰',
        // finished: false,
        // isError: true,
      }).sort({
        updatedAt: 1,
      })
      console.log('contentToDowload :>> ', contentToDowload.length)
      const results = []
      for (const content of contentToDowload) {
        if (action === 'reduceFacebookUrl') {
          const link = await utilHandler.reduceFacebookUrl(content.link)
          console.log('link :>> ', link)
          await CloneContentDataModel.findOneAndUpdate(
            { _id: content._id },
            {
              link,
            },
          )
          results.push(link)
        } else if (action === 'changeType') {
          await CloneContentDataModel.findOneAndUpdate(
            { _id: content._id },
            {
              type: 'love',
            },
          )
          results.push(content.dir)
        } else {
          // const random = Math.floor(Math.random() * captions.length)
          // console.log(captions[random])
          // console.log('data :>> ', content)
          // let contentType = ''
          // const isReel = content.link.includes('reel')
          // const isPost = content.link.includes('/p/')
          // if (isReel) contentType = 'reel'
          // if (isPost) contentType = 'album'
          // const result = await CloneContentDataModel.findOneAndUpdate(
          //   { _id: content._id },
          //   {
          //     msg: '',
          //     dir: '',
          //     linkFiles: '',
          //     isError: false,
          //     finished: false,
          //   },
          //   {
          //     returnOriginal: false,
          //   },
          // )
          // results.push(content._id)
          // var rimraf = require('rimraf')
          // rimraf.sync(content.dir)
          // const data = await CloneContentDataModel.findOneAndDelete({
          //   _id: content._id,
          // })
          // results.push(content._id)
          // const link = reduceFacebookUrl(content.link)
          // const link = content.link.split(''&set='')
          // const link = content.link.split('?fbid=')
          // const result = await CloneContentDataModel.find({
          //   link: { $regex: link[1] },
          // })
          // console.log('result.length :>> ', result.length)
          // await CloneContentDataModel.findOneAndDelete({
          //   _id: content._id,
          // })
          // results.push(`${content.link}|${result.length}`)
          // results.push(`${content.msg}|${content.dir}`)
          // if (content.dir) results.push(content.dir)
        }
      }
      console.log('All items processed:', results)
      return results
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async deleteContentErrorByShortName(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin', 'user'])
      const pageShortName = req.params.pageShortName

      const contentToDelete = await CloneContentDataModel.find({
        pageShortName: pageShortName,
        // finished: true,
        // isError: false,
        // isReuse: false,
        // platform: 'Pinterest',
      }).sort({
        updatedAt: 1,
      })
      console.log('contentToDelete :>> ', contentToDelete.length)
      const results = []
      for (const content of contentToDelete) {
        // const result = await CloneContentDataModel.findOneAndUpdate(
        //   { link: content.link },
        //   {
        //     // isError: false,
        //     // dir: '',
        //     contentType: 'img',
        //   },
        //   {
        //     returnOriginal: false,
        //   },
        // )
        results.push(content.msg + '||' + content.dir)
        // if (content.dir) {
        //   var rimraf = require('rimraf')
        //   rimraf.sync(content.dir)
        //   const data = await CloneContentDataModel.findOneAndDelete({
        //     _id: content._id,
        //   })
        //   // results.push(content.dir)
        // }
        // const data = await CloneContentDataModel.findOneAndDelete({
        //   _id: content._id,
        // })
        // const data = await CloneContentDataModel.findOneAndDelete({
        //   _id: content._id,
        // })
        // if (content.dir) results.push(content.dir)
      }
      console.log('All items processed:', results)
      return results
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
}

module.exports = CloneContentController
