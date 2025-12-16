const browserType = 'chromium'
const { chromium } = require('playwright')
const playwright = require('playwright')
const browserTimeOut = 10 * 10 * 1000
const FacebookAccountModel = require('@models/facebookAccount')
const BaseController = require('@controllers/BaseController')
const FacebookBotHandler = require('@utils/FacebookBotHandler')
const CloneContentDataModel = require('@models/cloneContentData')
const ErrorHandler = require('@utils/ErrorHandler')
const FacebookPageModel = require('@models/facebookPage')
const xPath = require('./Xpath')

const errHandler = new ErrorHandler()
const FBHandler = new FacebookBotHandler()
const isProxyEnabled = process.env.PROXY_ENABLE === 'true'
const launchOptions = {
  headless: false,
  executablePath: process.env.executablePath,
}

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
const delay = (time) => {
  return new Promise((resolve) => setTimeout(resolve, time))
}
const likeComment = (page) => {
  try {
    return new Promise(async (resolve, reject) => {
      const isLikeVisible = await page.isVisible(
        "xpath=//*[contains(text(), 'ถูกใจ') or contains(text(), 'Like')]",
      )
      console.log('like===================>', isLikeVisible)
      if (isLikeVisible) {
        await page.hover(
          "xpath=//*[contains(text(), 'ถูกใจ') or contains(text(), 'Like')]",
        )
        await page.waitForSelector(
          "xpath=//*[contains(text(), 'ถูกใจ') or contains(text(), 'Like')]",
        )
        await page.click(
          "//div[@role = 'button' and (@aria-label='รักเลย' or @aria-label='Love')]",
        )
        resolve(isLikeVisible)
      } else {
        resolve(isLikeVisible)
      }
    })
  } catch (error) {
    console.log('object :>> ', error)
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
const messages = [
  'ขอทุกพระองค์ทรงพระเจริญยิ่งยืนนาน💛',
  'ขอพระองค์ทรงพระเจริญยิ่งยืนนาน💛',
  'ทรงพระเจริญยิ่งยืนนาน🙏',
  'ภูมิใจในชาติเทิดทูนสถาบันขอพระองค์ทรงพระเจริญ💛🇹🇭',
  'ทรงพระเจริญยิ่งยืนนานด้วยเกล้าด้วยกระหม่อมขอเดชะ​💛',
  'ทรง​พระ​เจริญ​ยิ่งยืนนาน🙏💛',
  'ขอให้พระองค์ทรงพระเจริญยิ่งยืนนานค่ะ🙏💛',
  'ทรงพระเจริญยิ่งยืนนานด้วยเกล้าด้วยกระหม่อมขอเดชะ🙏💛',
  'รักเทิดทูนเหนือเกล้าทุกพระองค์ ขอพระองค์ ทรงพระเจริญ ยิ่งยืนนาน.🇹🇭',
]

const fetchRandomMessage = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const randomIndex = Math.floor(Math.random() * messages.length)
      resolve(messages[randomIndex])
    }, 1000) // Simulate a delay of 1 second
  })
}

const replyCommentMe = (page) => {
  console.log('replyCommentMe')
  try {
    return new Promise(async (resolve, reject) => {
      const random = Math.random() < 1
      console.log('random', random)
      const isReplyVisible = await page.isVisible(xPath.replyCommentBtn)
      console.log(
        'isReplyComment===================>',
        isReplyVisible && random,
      )
      if (isReplyVisible && random) {
        await page.click(xPath.replyCommentBtn)
        const inputMsg = await page.locator(xPath.replyCommentDiv)
        const msg = await fetchRandomMessage()
        await inputMsg.type(msg)
        await page.waitForTimeout(1000)
        await inputMsg.press('Enter')
        resolve(isReplyVisible)
      } else {
        resolve(isReplyVisible)
      }
    })
  } catch (error) {
    console.log('object :>> ', error)
  }
}
const scrollWithinDivReel = (
  page,
  reelNotLoop,
  reelCommentCounter,
  seemoreNotLikeCounter,
) => {
  const scrollAmount = 5
  return new Promise(async (resolve, reject) => {
    await page.evaluate((scrollAmount) => {
      const div = document.evaluate(
        '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div/div/div/div/div/div[1]/div[1]/div/div/div/div/div[2]/div/div/div/div/div[1]/div[2]/div[2]/div[2]/div[3]/div/div/div[1]/div/div[2]/div/div',
        document,
        null,
        XPathResult.FIRST_ORDERED_NODE_TYPE,
        null,
      ).singleNodeValue
      div.scrollBy(0, scrollAmount)
    }, scrollAmount)
    const isLike = await likeComment(page)
    if (isLike && reelCommentCounter == 2) {
      await replyCommentMe(page)
    }
    const isSeemoreVisible = await page.isVisible(
      "xpath=//*[contains(text(), 'ดูความคิดเห็นเพิ่มเติม') or contains(text(), 'View more comments')]",
    )
    console.log('seemore', isSeemoreVisible)
    if (isSeemoreVisible && !isLike) {
      await page.click(
        "xpath=//*[contains(text(), 'ดูความคิดเห็นเพิ่มเติม') or contains(text(), 'View more comments')]",
      )
      resolve({ reelCounter: 1, seemoreCounter: seemoreNotLikeCounter + 1 })
    } else {
      resolve({ reelCounter: reelNotLoop + 1, seemoreCounter: 1 })
    }
  })
}

async function reactReel(time, page) {
  await sleep(time * 1000)
  console.log(`DONE ${time}`)
  let isReelCommented = false
  let reelCommentCounter = 1
  let reelCommentScrollNotVisibleCounter = 1
  let seemoreNotLikeCounter = 0
  return new Promise(async (resolve) => {
    while (!isReelCommented && reelCommentCounter <= 100) {
      reelCommentCounter += 1
      await delay((reelCommentCounter + 1) * 1000)
      console.log('index', reelCommentCounter)
      const { reelCounter, seemoreCounter } = await scrollWithinDivReel(
        page,
        reelCommentScrollNotVisibleCounter,
        reelCommentCounter,
        seemoreNotLikeCounter,
      )
      reelCommentScrollNotVisibleCounter = reelCounter
      seemoreNotLikeCounter = seemoreCounter
      console.log('loop', reelCommentScrollNotVisibleCounter)
      console.log('seemoreCounter', seemoreCounter)
      if (
        reelCommentScrollNotVisibleCounter == 10 ||
        seemoreNotLikeCounter == 10
      ) {
        isReelCommented = true
        resolve(isReelCommented)
      }
    }
  })
}

const postContentProcessItem = async (page, contentType) => {
  return new Promise(async (resolve) => {
    console.log('pageName :>> ', page.name)
    const query = {}
    if (contentType) query.contentType = contentType
    query.type = page.type
    query.finished = true
    query.isReuse = true
    const cloneContent = await CloneContentDataModel.find(query).sort({
      createdAt: -1,
    })
    const random = Math.floor(Math.random() * cloneContent.length)
    const content = cloneContent[random]
    if (content?.dir) {
      console.log('content :>> ', content?.dir)
      const postResult = await FBHandler.postContentMain(content, page)
      resolve(postResult)
    } else {
      resolve(null)
    }
  })
}
class FacebookPageController extends BaseController {
  static async getFacebookPage(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const result = await FacebookPageModel.aggregate([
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
        type: 1,
      })
      return result
    } catch (error) {
      console.log(error)
      return errHandler.sendError(req, res, error)
    }
  }

  static async getFacebookPageById(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin', 'user'])
      const id = req.params.id
      const result = await FacebookPageModel.findOne({ _id: id })

      return result
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }

  static async createFacebookPage(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const { body } = req
      const data = new FacebookPageModel(body)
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
      const data = await FacebookPageModel.findOneAndUpdate({ _id: id }, body, {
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
      const data = await FacebookPageModel.findOneAndDelete({ _id: id })

      return data
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }

  static async replyComment(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const id = req.params.id
      const facebookPage = await FacebookPageModel.findOne({ _id: id })
      console.log('facebookPage :>> ', facebookPage)
      const account = await FacebookAccountModel.findOne({
        _id: facebookPage.accountOwnerId,
      })
      console.log('account :>> ', account)
      const browser = await playwright[browserType].launch({
        headless: false,
      })
      const context = await browser.newContext()
      context.setDefaultTimeout(browserTimeOut)
      const page = await facebookLogin(account, facebookPage.shortName, context)
      const linkInbox =
        'https://business.facebook.com/latest/inbox/facebook?mailbox_id=&selected_item_id=345791978609535&thread_type=FB_PAGE_POST'
      await page.waitForTimeout(3000)
      await page.goto(linkInbox)
      await page.waitForLoadState('load')
      await page.reload()
      await page.waitForLoadState('load')
      const continueLoop = true
      let loopCount = 1
      while (continueLoop && loopCount <= 30) {
        try {
          let isReelCommented = false
          console.log('postCount :', loopCount)
          await page.click(
            `//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div/div/div/div/div/div[1]/div[1]/div/div/div/div/div[2]/div/div/div/div/div[1]/div[2]/div[2]/div[1]/div/div[2]/div[1]/div/div/div/div/div/div[${loopCount}]`,
          )
          await page.waitForLoadState('load')

          while (!isReelCommented) {
            isReelCommented = await reactReel(loopCount, page)
          }
          loopCount += 1
        } catch (error) {
          loopCount += 1
          console.log('error', error)
          continue
        }
      }

      return {}
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }

  static async business(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const id = req.params.id
      const facebookPage = await FacebookPageModel.findOne({ _id: id })
      console.log('facebookPage :>> ', facebookPage.name)
      const account = await FacebookAccountModel.findOne({
        _id: facebookPage.accountOwnerId,
      })
      console.log('account :>> ', account.fullName)
      if (isProxyEnabled && process.env.PROXY_SERVER) {
        launchOptions.proxy = {
          server: process.env.PROXY_SERVER,
          username: process.env.PROXY_USERNAME || undefined,
          password: process.env.PROXY_PASSWORD || undefined,
        }
      }
      console.log('launchOptions :>> ', launchOptions)
      const browser = await chromium.launch(launchOptions)
      try {
        const context = await browser.newContext()
        context.setDefaultTimeout(browserTimeOut)
        const page = await facebookLogin(
          account,
          facebookPage.shortName,
          context,
        )
        const linkInbox =
          'https://business.facebook.com/latest/insights/overview'
        await page.goto(linkInbox)
        await page.waitForTimeout(600 * 1000)
        browser.close()
      } catch (error) {
        console.log('error :>> ', error)
        browser.close()
      }

      return {}
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }

  static async randomPost(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const { pageTargetArr, contentType } = req.body
      const result = []
      console.log('pageTargetArr :>> ', pageTargetArr)
      for (const [pageIndex, page] of pageTargetArr.entries()) {
        console.log('page :>> ', page.name)
        try {
          const postResult = await postContentProcessItem(page, contentType)
          result.push(postResult)
        } catch (error) {
          result.push(page.name)
        }
      }

      return result
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
}

module.exports = FacebookPageController
