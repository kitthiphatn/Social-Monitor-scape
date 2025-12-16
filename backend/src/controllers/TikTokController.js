const BaseController = require('@controllers/BaseController')
const ActionHandler = require('@utils/FacebookAction/ActionHandler')
const ShareHandler = require('@utils/FacebookShare/ShareHandler')
const ErrorHandler = require('@utils/ErrorHandler')
const FacebookAccountModel = require('@models/facebookAccount')
const TikTokAccountModel = require('@models/tiktokAccount')
const FacebookActiontModel = require('@models/facebookAction')
const FacebookAction = require('@models/facebookAction')
const UtilHandler = require('@utils/UtilHandler')
const xPath = require('@utils/Xpath')

const actionHandler = new ActionHandler()
const shareHandler = new ShareHandler()
const errHandler = new ErrorHandler()
const utilHandler = new UtilHandler()
const browserType = 'chromium'
const { chromium } = require('playwright')
const playwright = require('playwright')
const isProxyEnabled = process.env.PROXY_ENABLE === 'true'
const launchOptions = {
  headless: false,
  executablePath: process.env.executablePath,
}
const loginPage = 'https://web.facebook.com/'

const browserTimeOut = 10 * 10 * 1000
const delayTime = 5 * 1000
const headlessBrowser = false

const delay = (time) => {
  return new Promise((resolve) => setTimeout(resolve, time))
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

class TikTokController extends BaseController {
  static async getAccounts(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin', 'user'])
      const result = await TikTokAccountModel.find()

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
        if (isProxyEnabled && process.env.PROXY_SERVER) {
          launchOptions.proxy = {
            server: process.env.PROXY_SERVER,
            username: process.env.PROXY_USERNAME || undefined,
            password: process.env.PROXY_PASSWORD || undefined,
          }
        }
        console.log('launchOptions :>> ', launchOptions)
        const browser = await chromium.launch(launchOptions)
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
        if (isProxyEnabled && process.env.PROXY_SERVER) {
          launchOptions.proxy = {
            server: process.env.PROXY_SERVER,
            username: process.env.PROXY_USERNAME || undefined,
            password: process.env.PROXY_PASSWORD || undefined,
          }
        }
        console.log('launchOptions :>> ', launchOptions)
        const browser = await chromium.launch(launchOptions)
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
            // await page.waitForTimeout(3000)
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

      accounts.map(async (account, index) => {
        const actionObj = await actionHandler.getAction(actionKey)
        await delay((index + 1) * delayTime)
        if (isProxyEnabled && process.env.PROXY_SERVER) {
          launchOptions.proxy = {
            server: process.env.PROXY_SERVER,
            username: process.env.PROXY_USERNAME || undefined,
            password: process.env.PROXY_PASSWORD || undefined,
          }
        }
        console.log('launchOptions :>> ', launchOptions)
        const browser = await chromium.launch(launchOptions)
        const context = await browser.newContext()
        context.setDefaultTimeout(browserTimeOut)
        try {
          const page = await facebookLogin(account, context)
          await page.goto(link)
          await page.waitForTimeout(5000)

          await page.hover(xPath.actionBtn)
          await page.waitForSelector(actionObj.xPath)
          await page.click(actionObj.xPath)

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
          console.log('userName', account.userName)
          return null
        }
      })

      return accounts
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
  static async share(req, res) {
    try {
      const user = await super.checkTokenAvailable(req, ['system', 'admin'])
      const { link, group, targetKey } = req.body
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

      accounts.map(async (account, index) => {
        const actionObj = await shareHandler.getAction(targetKey)
        await delay((index + 1) * delayTime)
        if (isProxyEnabled && process.env.PROXY_SERVER) {
          launchOptions.proxy = {
            server: process.env.PROXY_SERVER,
            username: process.env.PROXY_USERNAME || undefined,
            password: process.env.PROXY_PASSWORD || undefined,
          }
        }
        console.log('launchOptions :>> ', launchOptions)
        const browser = await chromium.launch(launchOptions)

        const context = await browser.newContext()
        context.setDefaultTimeout(browserTimeOut)
        try {
          const page = await facebookLogin(account, context)
          await page.goto(link)
          await page.waitForTimeout(5000)
          await page.click(xPath.shareBtn)
          await page.click(actionObj.xPath)

          await page.waitForTimeout(5000)
          await page.goto(
            `https://web.facebook.com/${account.facebookId}/allactivity?activity_history=false&category_key=MANAGEYOURPOSTS&manage_mode=true&should_load_landing_page=false`,
          )
          const shareHistoryBtnVisible = await page.isVisible(
            xPath.shareHistoryBtn,
          )
          if (shareHistoryBtnVisible) {
            await page.waitForSelector(xPath.shareHistoryBtn)
            await page.click(xPath.shareHistoryBtn)
            await page.waitForTimeout(3000)
            await page.screenshot({
              path: `${dir}/${account._id}.png`,
            })
          } else {
            await page.waitForSelector(xPath.shareHistoryBtn2)
            await page.click(xPath.shareHistoryBtn2)
            await page.waitForTimeout(3000)
            await page.screenshot({
              path: `${dir}/${account._id}.png`,
            })
          }

          await browser.close()
        } catch (error) {
          await FacebookAccountModel.findOneAndUpdate(
            { _id: account._id },
            { isInvalid: true },
          )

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

      if (isProxyEnabled && process.env.PROXY_SERVER) {
        launchOptions.proxy = {
          server: process.env.PROXY_SERVER,
          username: process.env.PROXY_USERNAME || undefined,
          password: process.env.PROXY_PASSWORD || undefined,
        }
      }
      console.log('launchOptions :>> ', launchOptions)
      const browser = await chromium.launch(launchOptions)

      const context = await browser.newContext()
      context.setDefaultTimeout(browserTimeOut)
      try {
        const page = await facebookLogin(account, context)
        await page.goto(
          `https://web.facebook.com/profile.php?id=${account.facebookId}`,
        )
        // await page.waitForTimeout(5000)

        // await browser.close()
      } catch (error) {
        await FacebookAccountModel.findOneAndUpdate(
          { _id: account._id },
          { isInvalid: true },
        )
        console.log('error', error)
        console.log('userName', account.userName)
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
      if (isProxyEnabled && process.env.PROXY_SERVER) {
        launchOptions.proxy = {
          server: process.env.PROXY_SERVER,
          username: process.env.PROXY_USERNAME || undefined,
          password: process.env.PROXY_PASSWORD || undefined,
        }
      }
      console.log('launchOptions :>> ', launchOptions)
      const browser = await chromium.launch(launchOptions)
      const context = await browser.newContext()
      context.setDefaultTimeout(browserTimeOut)
      const page = await facebookLogin(account, context, true)
      await page.waitForTimeout(5000)
      const cookies = await page.context().cookies()
      const xsObj = cookies?.find((e) => e.name == 'xs')
      const result = await FacebookAccountModel.findOneAndUpdate(
        { _id: account._id },
        { isInvalid: false, facebookXs: xsObj.value },
      )
      await browser.close()

      return result
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
}

module.exports = TikTokController
