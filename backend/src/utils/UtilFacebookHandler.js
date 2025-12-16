const FacebookBotHandler = require('@utils/FacebookBotHandler')
const UtilHandler = require('@utils/UtilHandler')

const FBHandler = new FacebookBotHandler()
const utilHandler = new UtilHandler()

class UtilFacebookHandler {
  async facebookLogin(account, context) {
    try {
      return new Promise(async (resolve, reject) => {
        if (account.facebookXs) {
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
          reject()
        }
      })
    } catch (error) {
      console.log('object :>> ', error)
      return null
    }
  }
  async joinGroup(page, group) {
    return new Promise(async (resolve) => {
      try {
        await page.goto(group.link)
        await page.waitForLoadState('load')
        const elementXPath = await FBHandler.getXPathValid(page, [
          '//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div[2]/div/div/div[1]/div[2]/div/div/div/div/div[2]/div/div[1]/div/div/div',
          '//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div[2]/div/div/div[1]/div[2]/div/div/div/div/div[2]/div/div[1]/div',
          '//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div[1]/div[2]/div/div/div/div/div[2]/div/div[1]/div/div/div/div',
        ])
        if (elementXPath) {
          await page.click(elementXPath)
          await page.waitForTimeout(15000)
          resolve(true)
        } else {
          await page.waitForTimeout(5000)
          resolve(group.link)
        }
      } catch (error) {
        console.log('error :>> ', error)
        resolve(group.link)
      }
    })
  }
  async getMember(page, group) {
    return new Promise(async (resolve) => {
      try {
        await page.goto(group.link)
        await page.waitForLoadState('load')
        const xPath = await FBHandler.getXPathValid(page, [
          '//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div[2]/div/div/div[1]/div[2]/div/div/div/div/div[1]/div/div/div/div[1]/div/div[2]/span/div/div/span/div/div[3]/a',
          '//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div[2]/div/div/div[1]/div[2]/div/div/div/div/div[1]/div/div/div/div/div/div[2]/span/div/div/span/div/div[3]/a',
          '//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div[1]/div[2]/div/div/div/div/div[1]/div/div/div/div/div/div[2]/span/div/div/span/div/div[3]/a',
        ])
        if (!xPath) {
          await page.waitForTimeout(1500000)
        }
        const elementXPath = await page.$(xPath)
        const elementText = await elementXPath.textContent()
        const memberNumber = await utilHandler.textToNumber(elementText)
        resolve(memberNumber || 0)
      } catch (error) {
        console.log('error :>> ', error)
        resolve(0)
      }
    })
  }
}
module.exports = UtilFacebookHandler
