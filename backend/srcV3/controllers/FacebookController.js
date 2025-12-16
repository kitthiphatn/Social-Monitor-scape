const BaseController = require('@controllers/BaseController')
const ActionHandler = require('@utils/FacebookAction/ActionHandler')
const ShareHandler = require('@utils/FacebookShare/ShareHandler')
const FacebookBotHandler = require('@utils/FacebookBotHandler')
const ErrorHandler = require('@utils/ErrorHandler')
const FacebookAccountModel = require('@models/facebookAccount')
const FacebookPageAccountLikeModel = require('@models/facebookPageAccountLike')
const FacebookActiontModel = require('@models/facebookAction')
const FacebookAction = require('@models/facebookAction')
const UtilHandler = require('@utils/UtilHandler')
const xPath = require('@utils/Xpath')
const UtilIGHandler = require('@utils/UtilIGHandler')
const UtilTikTokHandler = require('@utils/UtilTikTokHandler')
const UtilPinterestHandler = require('@utils/UtilPinterestHandler')

const utilIGHandler = new UtilIGHandler()
const utilTikTokHandler = new UtilTikTokHandler()
const utilPinterestHandler = new UtilPinterestHandler()
const FBHandler = new FacebookBotHandler()

const actionHandler = new ActionHandler()
const shareHandler = new ShareHandler()
const errHandler = new ErrorHandler()
const utilHandler = new UtilHandler()
const { chromium } = require('playwright')
const playwright = require('playwright')
const browserType = 'chromium'
const loginPage = 'https://web.facebook.com/'

const browserTimeOut = 60 * 1000
const delayTime = 10 * 1000
const headlessBrowser = false
const concurrencyLimit = 1
const maxGroupCount = 4

const delay = (time) => {
  return new Promise((resolve) => setTimeout(resolve, time))
}
const loginHandler = (account) => {
  return new Promise(async (resolve, reject) => {
    const browser = await chromium.launch({
      headless: false,
      executablePath: process.env.executablePath,
    })
    try {
      const context = await browser.newContext()
      context.setDefaultTimeout(browserTimeOut)
      const online = await utilHandler.checkInternet()
      if (!online) throw 'checkInternet error'
      console.log('account :>> ', account)
      switch (account.platform) {
        case 'IG':
          page = await utilIGHandler.loginIg(account, context)
          page.goto('https://www.instagram.com/')
          break
        case 'TikTok':
          page = await utilTikTokHandler.loginTiktok(account, context)
          page.goto('https://www.tiktok.com/')
          break
        case 'Pinterest':
          page = await utilPinterestHandler.loginPinterest(account, context)
          page.goto('https://www.pinterest.com')
          break
        default:
          page = await FBHandler.facebookLogin(account, context, false)
          page.goto('https://www.facebook.com/')
          break
      }
      resolve({ browser, page })
    } catch (error) {
      console.log('object :>> ', error)
      return reject(error)
    }
  })
}
const facebookLogin = (account, context, isGetXs) => {
  try {
    return new Promise(async (resolve, reject) => {
      if (account.facebookXs && !isGetXs) {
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
        context.addCookies(cookies)
        const page = await context.newPage()
        resolve(page)
      } else {
        const page = await context.newPage()
        await page.goto(loginPage)
        await page.waitForLoadState('load')
        await page.reload()
        await page.waitForLoadState('load')
        const inputUserName = await page.$('[id="email"]')
        const inputPassword = await page.$('[id="pass"]')
        await inputUserName.type(account.userName)
        await inputPassword.type(account.password)
        await page.waitForTimeout(2000)
        await inputPassword.press('Enter')
        await page.waitForTimeout(5000)
        resolve(page)
      }
    })
  } catch (error) {
    console.log('object :>> ', error)
    return null
  }
}
const likeContent = (page) => {
  return new Promise(async (resolve, reject) => {
    const isLikeVisible = await page.isVisible(
      "//div[@role = 'button' and  (@aria-label='ถูกใจ' or @aria-label='Like')]",
    )
    console.log('like===================>', isLikeVisible)
    if (isLikeVisible) {
      try {
        await page.hover(
          "//div[@role = 'button' and  (@aria-label='ถูกใจ' or @aria-label='Like')]",
        )
        await page.waitForTimeout(1000)
        const isLoveVisible = await page.isVisible(
          "//div[@role = 'button' and  (@aria-label='รักเลย' or @aria-label='Love')]",
        )
        const isSame = Math.random() < 0.1
        if (isLoveVisible && isSame) {
          await page.click(
            "//div[@role = 'button' and (@aria-label='รักเลย' or @aria-label='Love')]",
          )
        } else {
          await page.click(
            "//div[@role = 'button' and (@aria-label='ถูกใจ' or @aria-label='Like')]",
          )
        }
        await page.waitForTimeout(4000)
        resolve(isLikeVisible)
      } catch (error) {
        console.log('error :>> ', error)
        resolve(isLikeVisible)
      }
    } else {
      resolve(isLikeVisible)
    }
  })
}
const autoLike = async (page, link, maxCountReact) => {
  return new Promise(async (resolve) => {
    try {
      await page.goto(link)
      await page.waitForLoadState('load')
      let continueLoop = true
      let index = 0
      let countReact = 0
      while (continueLoop) {
        await page.waitForTimeout(1500)
        await page.evaluate(() => {
          window.scrollBy({ top: 250, left: 0, behavior: 'smooth' })
        })
        if (countReact <= maxCountReact) {
          const isLikeContent = await likeContent(page)
          if (isLikeContent) countReact++
        }
        index++
        if (index == maxCountReact + 10 || countReact == maxCountReact) {
          continueLoop = false
          resolve()
        }
      }
    } catch (error) {
      console.log('error :>> ', error)
      resolve()
    }
  })
}
const mainActionReact = async (account, { actionKey, link, dir }) => {
  return new Promise(async (resolve) => {
    const browser = await playwright[browserType].launch({
      headless: headlessBrowser,
    })
    try {
      const actionObj = await actionHandler.getAction(actionKey)
      console.log('actionObj :>> ', actionObj)

      const context = await browser.newContext()
      context.setDefaultTimeout(browserTimeOut)
      try {
        const page = await facebookLogin(account, context)
        await page.goto(link)
        await page.waitForLoadState('load')
        const actionBtnXpath = await FBHandler.getXPathValid(page, [
          '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[5]/div/div/div[1]/div/div[2]/div/div[1]/div[1]',
          '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[4]/div/div/div[1]/div/div[2]/div/div[1]/div[1]',
          xPath.actionBtn,
        ])
        if (actionObj.key === '1') {
          await page.click(actionBtnXpath)
        } else {
          await page.waitForTimeout(1000)
          await page.hover(actionBtnXpath)
          await page.waitForTimeout(1500)
          const actionPoinXpath = await FBHandler.getXPathValid(
            page,
            actionObj.xPath,
          )
          await page.waitForSelector(actionPoinXpath)
          await page.click(actionPoinXpath)
        }
        await page.waitForTimeout(5000)
        await page.screenshot({
          path: `${dir}/${account._id}.png`,
        })
        await browser.close()
      } catch (error) {
        await FacebookAccountModel.findOneAndUpdate(
          { _id: account._id },
          { isInvalid: true },
        )

        console.log('error', error)
        console.log('name', account.name)
        return account.name
      }
    } catch (error) {
      console.log('error account:>> ', account.fullName)
    } finally {
      browser.close()
      resolve()
    }
  })
}
const mainActionScrollLike = async (account, { actionKey, link, count }) => {
  return new Promise(async (resolve) => {
    const browser = await playwright[browserType].launch({
      headless: headlessBrowser,
    })
    try {
      const context = await browser.newContext()
      context.setDefaultTimeout(browserTimeOut)
      const page = await facebookLogin(account, context)
      await autoLike(page, link, count)
      await browser.close()
    } catch (error) {
      console.log('error :>> ', error)
    } finally {
      browser.close()
      resolve()
    }
  })
}
const mainActionShareToFeed = async (account, { link, msg }) => {
  return new Promise(async (resolve) => {
    const browser = await playwright[browserType].launch({
      headless: headlessBrowser,
    })
    try {
      const context = await browser.newContext()
      context.setDefaultTimeout(browserTimeOut)
      const page = await facebookLogin(account, context)
      await page.goto(link)
      await page.waitForLoadState('load')
      const isPost = link.includes('/posts/') || link.includes('?story_fbid=')
      if (isPost) {
        await page.click(
          await FBHandler.getXPathValid(page, [
            '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[13]/div/div/div[5]/div/div/div[1]/div/div[2]/div/div[3]/div',
            '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[4]/div/div/div[1]/div/div[2]/div/div[3]/div',
            '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[5]/div/div/div[1]/div/div[2]/div/div[3]/div',
          ]),
        )
      } else {
        await page.click(
          await FBHandler.getXPathValid(page, [
            xPath.shareBtn,
            "//div[@role = 'button' and (@placeholder='แชร์' or @placeholder='Share')]",
            '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[4]/div/div/div[1]/div/div[2]/div/div[3]/div',
            '//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div/div[1]/div/div[2]/div/div/div[1]/div[1]/div[1]/div/div/div[2]/div/div/div/div/div/div[3]/span/div',
          ]),
        )
      }
      await page.waitForTimeout(1000)
      if (msg && msg !== 'undefined') {
        const inputMsg = await page.locator(
          await FBHandler.getXPathValid(page, [
            "//div[@role = 'textbox' and (@placeholder='บอกอะไรสักหน่อยเกี่ยวกับสิ่งนี้...' or @placeholder='Say something about this...')]",
            "//div[@role = 'textbox' and (@aria-placeholder='เขียนอะไรเกี่ยวกับโพสต์นี้หน่อย (ไม่บังคับ)' or @aria-placeholder='Say something about this (optional)')]",
            '//html/body/div[1]/div/div[1]/div/div[4]/div/div/div[1]/div/div[2]/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div[1]/form/div/div/div[2]/div/div/div/div[1]/div/div[1]/div[1]',
          ]),
        )
        await inputMsg.type(msg)
      }
      await page.waitForTimeout(2000)
      await page.click(
        await FBHandler.getXPathValid(page, [
          "//div[@role = 'button' and (@aria-label='แชร์เลย' or @aria-label='Share now')]",
          '//html/body/div[1]/div/div[1]/div/div[4]/div/div/div[1]/div/div[2]/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div[1]/form/div/div/div[3]/div/div/div/div[1]/div',
        ]),
      )
      await page.waitForTimeout(3000)
      await page.goto('https://www.facebook.com/me')
      await page.waitForTimeout(3000)
      await browser.close()
    } catch (error) {
      console.log('error :>> ', error)
    } finally {
      browser.close()
      resolve()
    }
  })
}
const mainActionShareToGroup = async (account, { link, msg }) => {
  return new Promise(async (resolve, reject) => {
    const browser = await playwright[browserType].launch({
      headless: headlessBrowser,
    })
    try {
      const context = await browser.newContext()
      context.setDefaultTimeout(browserTimeOut)
      const page = await facebookLogin(account, context)
      console.log('account :>> ', account.facebookGroups)
      await page.goto(link)
      await page.waitForLoadState('load')
      const isPost = link.includes('/posts/') || link.includes('?story_fbid=')
      const groups = await utilHandler.getRandomArr(
        account.facebookGroups,
        maxGroupCount,
      )
      console.log('groups :>> ', groups)
      let continueLoop = true
      let index = 0
      let countShare = 0
      while (continueLoop) {
        console.log('group :>> ', groups[index])
        if (isPost) {
          await page.click(
            await FBHandler.getXPathValid(page, [
              '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[13]/div/div/div[5]/div/div/div[1]/div/div[2]/div/div[3]/div',
              '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[4]/div/div/div[1]/div/div[2]/div/div[3]/div',
              '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[5]/div/div/div[1]/div/div[2]/div/div[3]/div',
            ]),
          )
        } else {
          await page.click(
            await FBHandler.getXPathValid(page, [
              xPath.shareBtn,
              "//div[@role = 'button' and (@placeholder='แชร์' or @placeholder='Share')]",
              '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[4]/div/div/div[1]/div/div[2]/div/div[3]/div',
              '//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div/div[1]/div/div[2]/div/div/div[1]/div[1]/div[1]/div/div/div[2]/div/div/div/div/div/div[3]/span/div',
            ]),
          )
        }
        await page.waitForTimeout(3000)
        const shareToGroupBtn = await FBHandler.getXPathValid(page, [
          "//div[@role='button'][.//span[normalize-space()='Group' or normalize-space()='กลุ่ม']]",
        ])
        await page.waitForSelector(shareToGroupBtn)
        await page.click(shareToGroupBtn)
        await page.waitForTimeout(3000)
        const isshareContent = await utilHandler.shareContentToGroup(
          page,
          groups[index],
          msg,
        )
        if (isshareContent) countShare++
        index++
        if (index == groups.length) {
          continueLoop = false
          await browser.close()
        }
      }
      await browser.close()
      resolve()
    } catch (error) {
      console.log('error :>> ', error)
      reject(error)
    } finally {
      browser.close()
    }
  })
}
const mainActionLikePage = async (account, { pageName, link, addFavorite }) => {
  return new Promise(async (resolve) => {
    const browser = await playwright[browserType].launch({
      headless: headlessBrowser,
    })
    try {
      const context = await browser.newContext()
      context.setDefaultTimeout(browserTimeOut)
      const isAccountLike = account.facebookPages?.includes(pageName)
      const page = await facebookLogin(account, context)
      await page.goto(link)
      await page.waitForTimeout(5000)
      const pageLikeBtnXpath = await FBHandler.getXPathValid(page, [
        "//div[@role='button'][.//span[normalize-space()='ติดตาม' or normalize-space()='Follow']]",
        "//div[@role='button'][.//span[normalize-space()='ถูกใจ' or normalize-space()='Like']]",
      ])
      if (pageLikeBtnXpath) {
        await page.click(pageLikeBtnXpath)
        await page.waitForTimeout(5000)
      }
      await page.waitForTimeout(2000)
      const isPagedLikeBtnVisible = await FBHandler.getXPathValid(page, [
        "//div[@role='button'][.//span[normalize-space()='กำลังติดตาม' or normalize-space()='Following']]",
        "//div[@role='button'][.//span[normalize-space()='ถูกใจแล้ว' or normalize-space()='Liked']]",
      ])
      if (isPagedLikeBtnVisible && addFavorite) {
        await page.click(isPagedLikeBtnVisible)
        await page.waitForTimeout(5000)
        const addFavoriteXpath = await FBHandler.getXPathValid(page, [
          '//html/body/div[1]/div/div[1]/div/div[4]/div/div/div[1]/div/div[2]/div/div/div/div/div[1]/div[3]/div[2]/div[2]/div',
          "//div[@role='radio'][.//span[normalize-space()='รายการโปรด' or normalize-space()='Favorites']]",
        ])
        await page.click(addFavoriteXpath)
        await page.waitForTimeout(1000)
        await page.click(
          "//div[@role = 'button' and  (@aria-label='อัพเดต' or @aria-label='Update')]",
        )
        await page.waitForTimeout(8000)
      }
      await browser.close()
      await FacebookPageAccountLikeModel.updateOne(
        { link: link },
        {
          $push: {
            accounts: account._id,
            accountNames: account.fullName,
          },
        },
      )
      await FacebookAccountModel.updateOne(
        { _id: account._id },
        { $push: { facebookPages: pageName } },
      )
    } catch (error) {
      // await FacebookAccountModel.findOneAndUpdate(
      //   { _id: account._id },
      //   { isInvalid: true },
      // )
      console.log('error', error)
      console.log('userName', account.userName)
    } finally {
      browser.close()
      resolve()
    }
  })
}
const processItem = async (index, account, info) => {
  return new Promise(async (resolve, reject) => {
    try {
      if (index + 1 > concurrencyLimit) await delay(5000)
      console.log(`Processed item: ${index} | ${account.fullName}`)
      switch (info.action) {
        case 'reactPost':
          await mainActionReact(account, info)
          break
        case 'scrollLike':
          await mainActionScrollLike(account, info)
          break
        case 'shareToFeed':
          await mainActionShareToFeed(account, info)
          break
        case 'shareToGroup':
          await mainActionShareToGroup(account, info)
          break
        case 'likePage':
          await mainActionLikePage(account, info)
          break
        default:
          break
      }
      resolve(account.fullName)
    } catch (error) {
      console.log('object :>> ', error)
      reject(error)
    }
  })
}

const runWithConcurrency = async (accounts, info) => {
  const results = []
  const executing = new Set()
  for (const [index, account] of accounts.entries()) {
    const promise = processItem(index, account, info).then((result) => {
      executing.delete(promise)
      return result
    })
    executing.add(promise)
    results.push(promise)
    if (executing.size >= concurrencyLimit) {
      await Promise.race(executing)
    }
  }
  await Promise.all(executing)
  return Promise.all(results)
}

class FacebookController extends BaseController {
  static async getAccounts(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin', 'user'])
      const result = await FacebookAccountModel.find().sort({
        createdAt: 1,
      })

      return result
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async getAccountById(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin', 'user'])
      const id = req.params.id
      const result = await FacebookAccountModel.findOne({ _id: id })

      return result
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async importAccounts(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin', 'user'])
      const { accounts, owner } = req.body
      console.log('accounts', accounts)
      let result = []

      await Promise.all(
        accounts.map(async (account) => {
          const accountModel = await FacebookAccountModel.findOneAndUpdate(
            { facebookId: account.facebookId },
            {
              userName: account.userName,
              password: account.password,
              fullName: account.fullName,
              facebookId: account.facebookId,
              gender: account.gender,
              age: account.age,
              tel: account.tel,
              group: account.group,
              status: account.status,
              facebookXs: account.facebookXs,
              facebookDisplayVersion: account.facebookDisplayVersion,
              isInvalid: account.isInvalid,
              owner: owner,
            },
            {
              upsert: true,
              returnOriginal: false,
            },
          )

          result.push(result)
        }),
      )

      return result
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async getXsCookie(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      let accounts = await FacebookAccountModel.find({
        isInvalid: true,
      })
      accounts.map(async (account, index) => {
        await delay((index + 1) * delayTime)
        const browser = await playwright[browserType].launch({
          headless: false,
        })
        const context = await browser.newContext()
        context.setDefaultTimeout(browserTimeOut)
        try {
          const page = await facebookLogin(account, context, true)
          await page.waitForTimeout((index + 1) * 5000)
          const cookies = await page.context().cookies()
          const xsObj = cookies?.find((e) => e.name == 'xs')
          await FacebookAccountModel.findOneAndUpdate(
            { _id: account._id },
            // { isInvalid: false },
            { isInvalid: false, facebookXs: xsObj.value },
          )

          await browser.close()
        } catch (error) {
          console.log('error', error)
          console.log('userName', account.userName)
          return null
        }
      })

      return accounts
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async clearInvalidAccount(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      let accounts = await FacebookAccountModel.find({
        isInvalid: true,
      })
      await Promise.all(
        accounts.map(async (account, index) => {
          await FacebookAccountModel.findOneAndUpdate(
            { _id: account._id },
            { isInvalid: false },
          )
        }),
      )

      return accounts
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async createAccount(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin', 'user'])
      const { body } = req
      const account = new FacebookAccountModel(body)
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
      const result = await FacebookAccountModel.findOneAndUpdate(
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
  static async deleteAccount(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const id = req.params.id
      const result = await FacebookAccountModel.findOneAndDelete({ _id: id })

      return result
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async post(req, res) {
    try {
      const user = await super.checkTokenAvailable(req, ['system', 'admin'])
      const files = await utilHandler.upload(req, res)
      const { msg, group } = req.body
      console.log('msg', msg)

      let accounts = await FacebookAccountModel.find({
        status: 'true',
        group,
      })
      if (group === 'A')
        accounts = await FacebookAccountModel.find({
          status: 'true',
        })
      const action = new FacebookAction({
        userId: user._id,
        type: 'post',
        msg,
        images: files.map(({ path }) => path),
        group: group,
        accounts,
        dirResult: Date.now(),
      })
      const actionResult = await action.save()
      const dir = await utilHandler.mkDir(
        `./result/post/${actionResult.dirResult}`,
      )

      accounts.map(async (account, index) => {
        await delay((index + 1) * delayTime)
        const browser = await playwright[browserType].launch({
          headless: headlessBrowser,
        })
        console.log('account', account)
        const context = await browser.newContext()
        context.setDefaultTimeout(browserTimeOut)
        try {
          const page = await facebookLogin(account, context)
          // Goto Profile
          await page.goto(
            `https://web.facebook.com/profile.php?id=${account.facebookId}`,
          )
          await page.waitForTimeout(5000)

          const postBtnV1Visible = await page.isVisible(xPath.postBtnV1)
          // const postBtnV1Visible = await page.isVisible(xPath.postBtnV1)
          if (postBtnV1Visible) {
            // Click Post Button
            await page.click(xPath.postBtnV1)
            // Check Massage Post
            if (msg && msg !== 'undefined') {
              const inputMsg = await page.locator(xPath.msgInputV1)
              await inputMsg.type(msg)
              await page.waitForTimeout(5000)
            }
            // Post Images
            const [fileChooser] = await Promise.all([
              page.waitForEvent('filechooser'),
              page.locator(xPath.fileInputV1).click(),
            ])
            await fileChooser.setFiles(actionResult.images)
            await page.waitForTimeout(5000)
            await page.click(xPath.postClickBtnV1)
            await page.waitForTimeout(5000)
            // Get Result Screenshot
            await page.goto(
              `https://web.facebook.com/${account.facebookId}/allactivity?activity_history=false&category_key=MANAGEYOURPOSTS&manage_mode=true&should_load_landing_page=false`,
            )
            await page.waitForSelector(
              '//html/body/div[1]/div[1]/div[1]/div/div[3]/div/div/div/div[1]/div[1]/div[2]/div/div/div/div/div/div[4]',
            )
            await page.click(xPath.postHistoryV1)
          } else {
            // Click Post Button
            await page.click(xPath.postBtnV2)
            // Check Massage Post
            if (msg && msg !== 'undefined') {
              const inputMsg = await page.locator(xPath.msgInputV2)
              await inputMsg.type(msg)
              await page.waitForTimeout(5000)
            }
            // Post Images
            const [fileChooser] = await Promise.all([
              page.waitForEvent('filechooser'),
              page.locator(xPath.fileInputV2).click(),
            ])
            await fileChooser.setFiles(actionResult.images)
            await page.waitForTimeout(5000)
            await page.click(xPath.postClickBtnV2)
            await page.waitForTimeout(5000)
            // Get Result Screenshot
            await page.goto(
              `https://web.facebook.com/${account.facebookId}/allactivity?activity_history=false&category_key=MANAGEYOURPOSTS&manage_mode=true&should_load_landing_page=false`,
            )
            // await page.waitForTimeout(3000)
            await page.waitForSelector(xPath.postHistoryV2)
            await page.click(xPath.postHistoryV2)
          }

          await page.waitForTimeout(5000)
          // await page.evaluate(() => window.scrollTo(0, 500))

          await page.screenshot({
            path: `${dir}/${account._id}.png`,
          })
          await browser.close()
        } catch (error) {
          await FacebookAccountModel.findOneAndUpdate(
            { _id: account._id },
            { isInvalid: true },
          )

          console.log('userName', account.userName)
          console.log('error', error)
          return null
        }
      })

      return accounts
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async likePost(req, res) {
    try {
      const user = await super.checkTokenAvailable(req, ['system', 'admin'])
      const { link, group, actionKey } = req.body
      if (!link) throw { massage: 'link not found' }
      let accounts = await FacebookAccountModel.find({
        status: 'true',
        group,
      })
      if (group === 'A')
        accounts = await FacebookAccountModel.find({
          status: 'true',
        })
      const action = new FacebookAction({
        userId: user._id,
        type: 'reaction',
        actionKey,
        link: link,
        group: group,
        accounts,
        dirResult: Date.now(),
      })
      const actionResult = await action.save()
      const dir = await utilHandler.mkDir(
        `./result/reaction/${actionResult.dirResult}`,
      )
      const info = {
        action: 'reactPost',
        actionKey,
        link,
        dir,
      }
      const results = await runWithConcurrency(accounts, info)

      return results
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async scrollLike(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const { link, group, actionKey, count } = req.body
      let accounts = await FacebookAccountModel.find({
        status: 'true',
        group,
      })
      if (group === 'A')
        accounts = await FacebookAccountModel.find({
          status: 'true',
        })
      const info = {
        action: 'scrollLike',
        actionKey,
        link,
        count,
      }
      const results = await runWithConcurrency(accounts, info)
      return results
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async likePage(req, res) {
    try {
      const user = await super.checkTokenAvailable(req, ['system', 'admin'])
      const { link, group, addFavorite } = req.body
      console.log('req.body :>> ', req.body)
      const pageName = await FBHandler.getPageAccountLike(link)
      console.log('pageName', pageName)
      const facebookPageAccountLike =
        await FacebookPageAccountLikeModel.findOneAndUpdate(
          { link: link },
          { name: pageName, link },
          {
            upsert: true,
            returnOriginal: false,
          },
        )
      let accounts = await FacebookAccountModel.find({
        status: 'true',
        group,
      })
      if (group === 'A')
        accounts = await FacebookAccountModel.find({
          status: 'true',
        })

      const info = {
        action: 'likePage',
        pageName,
        link,
        addFavorite,
      }
      await runWithConcurrency(accounts, info)
      return accounts
    } catch (error) {
      console.log('error :>> ', error)
      return errHandler.sendError(req, res, error)
    }
  }
  static async share(req, res) {
    try {
      const user = await super.checkTokenAvailable(req, ['system', 'admin'])
      const { link, group, targetKey, msg } = req.body
      let accounts = await FacebookAccountModel.find({
        status: 'true',
        group,
      })
      if (group === 'A')
        accounts = await FacebookAccountModel.find({
          status: 'true',
        })
      const action = new FacebookAction({
        userId: user._id,
        type: 'share',
        target: targetKey,
        link: link,
        group: group,
        accounts,
        dirResult: Date.now(),
      })
      const actionResult = await action.save()
      const dir = await utilHandler.mkDir(
        `./result/share/${actionResult.dirResult}`,
      )
      const actionObj = await shareHandler.getAction(targetKey)
      console.log('targetKey', targetKey)
      // targetKey (แชร์ไปยังฟีด, แชร์ไปยังกลุ่ม)
      // linkType (photo, posts, watch,videos, reel)
      if (targetKey === '1') {
        const info = {
          action: 'shareToFeed',
          link,
          msg,
        }
        await runWithConcurrency(accounts, info)
      } else if (targetKey === '3') {
        const info = {
          action: 'shareToGroup',
          link,
          msg,
        }
        await runWithConcurrency(accounts, info)
      }

      return accounts
    } catch (error) {
      console.log('error :>> ', error)
      return errHandler.sendError(req, res, error)
    }
  }
  static async getActions(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin', 'user'])
      const { amount } = req.headers
      const result = await FacebookActiontModel.find()
      if (amount === 'undefined') {
        return result.reverse()
      } else {
        return result.slice(-amount).reverse()
      }
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async getActionById(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const id = req.params.id
      const result = await FacebookActiontModel.findOne({ _id: id })

      return result
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async openBrowserById(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const id = req.params.id
      let account = await FacebookAccountModel.findOne({
        _id: id,
      })
      console.log('account :>> ', account)
      try {
        const { browser, page } = await loginHandler(account)

        await delay(600 * 1000)
        await browser.close()
      } catch (error) {
        console.log('error', error)
        return null
      }
      return account
    } catch (error) {
      console.log('error :>> ', error)
      return errHandler.sendError(req, res, error)
    }
  }
  static async scorePlayById(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const id = req.params.id
      let account = await FacebookAccountModel.findOne({
        _id: id,
      })

      const browser = await chromium.launch({
        headless: false,
        executablePath: process.env.executablePath,
      })
      try {
        const context = await browser.newContext()
        context.setDefaultTimeout(browserTimeOut)
        const page = await facebookLogin(account, context)
        await page.goto(
          `https://web.facebook.com/profile.php?id=${account.facebookId}`,
        )
        await delay(600 * 1000)
        await browser.close()
      } catch (error) {
        await browser.close()
        console.log('error', error)
        return null
      }
      return account
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }

  static async getXsCookieById(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const id = req.params.id
      let account = await FacebookAccountModel.findOne({
        _id: id,
      })
      const browser = await playwright[browserType].launch({
        headless: headlessBrowser,
      })
      try {
        const context = await browser.newContext()
        context.setDefaultTimeout(browserTimeOut)
        const page = await facebookLogin(account, context, true)
        await page.waitForTimeout(5000)
        let cookies = await page.context().cookies()
        let xsObj = cookies?.find((e) => e.name == 'xs')
        if (xsObj) {
          const result = await FacebookAccountModel.findOneAndUpdate(
            { _id: account._id },
            { isInvalid: false, facebookXs: xsObj.value },
          )
          return result
        } else {
          console.log('XS NOT FOUND :>> ')
          await page.waitForTimeout(180 * 1000)
          cookies = await page.context().cookies()
          let xsObj = cookies?.find((e) => e.name == 'xs')
          const result = await FacebookAccountModel.findOneAndUpdate(
            { _id: account._id },
            { isInvalid: false, facebookXs: xsObj.value },
          )
          console.log('result :>> ', result)
          await browser.close()
          return result
        }
      } catch (error) {
        console.log('error :>> ', error)
        await browser.close()
      }
    } catch (error) {
      console.log('error :>> ', error)
      return errHandler.sendError(req, res, error)
    }
  }

  static async scorePlayById(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const id = req.params.id
      const account = await FacebookAccountModel.findOne({
        _id: id,
      })
      const link = 'https://www.facebook.com/?filter=friends&sk=h_chr'
      await mainActionScrollLike(account, { link, count: 20 })
      return account
    } catch (error) {
      console.log('error', error)
      console.log('userName', account.userName)
      return errHandler.sendError(req, res, error)
    }
  }
}

module.exports = FacebookController
