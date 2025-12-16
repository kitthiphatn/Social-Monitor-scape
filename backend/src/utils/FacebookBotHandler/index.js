const browserTimeOut = 50 * 1000
const xPath = require('./XPath')
const FacebookAccountModel = require('@models/facebookAccount')
const FacebookPageCloneTargetModel = require('@models/facebookPageCloneTarget')
const CloneContentDataModel = require('@models/cloneContentData')
const FacebookPageAccountLikeModel = require('@models/facebookPageAccountLike')
const MassageListModel = require('@models/massageList')
const UtilHandler = require('@utils/UtilHandler')
const UtilIGHandler = require('@utils/UtilIGHandler')
const ActionHandler = require('@utils/FacebookAction/ActionHandler')
const contentXPath = require('@utils/XpathPostContent')
const actionHandler = new ActionHandler()
const FacebookPageModel = require('@models/facebookPage')
const playwright = require('playwright')
const browserType = 'chromium'
const isProxyEnabled = process.env.PROXY_ENABLE === 'true'
const launchOptions = {
  headless: false,
  executablePath: process.env.executablePath,
}
const concurrencyLimit = process.env.concurrencyLimit || 1

const utilIGHandler = new UtilIGHandler()
const utilHandler = new UtilHandler()
const delay = (time) => {
  return new Promise((resolve) => setTimeout(resolve, time))
}
const textsToRemove = [
  'more\n',
  'See translation',
  // '#สาวสวย',
  // '#สาวมัธยม',
  // '#สาวบัญชี',
  // '#นักเรียน',
  // '#สาวมหาลัย',
  // '#สาวแว่น',
  // 'ผิด \n 🥹 \n ',
  // 'ผิด \n',
  // '#แบบทดสอบจิตใจ',
  // '💥มองหาวาร์ปป👇👇 \n',
  // ' ❤️ \n',
  // ' . \n',
  // ' 💥',
  // '❤️ mssg.me/nnnkx2',
  // '❤️ shorturl.asia/8hwO2',
  // '💥วาร์ปป ',
  // 'มองหาวาร์ปป mssg.me/nnnkx2.',
]
const beginTexts = [
  // 'วาร์ป',
  // 'ลิ้งค์',
  // 'Shopee:',
  // 'https://s.shopee.co',
  // '📍',
  // '\n.\n.',
  // ' 💘\n-\n',
  // 'No problem!',
  // '#cats_of_lovee',
  // '#cat',
  // '#黒猫',
  // '#blackcat',
  // '.....',
  // '\n . \n .',
  // '#AI',
  // '#กีฬา',
  // '🥰..',
  // '..',
]
class FacebookBotHandler {
  login(context, account) {
    return new Promise(async (resolve, reject) => {
      try {
        context.setDefaultTimeout(browserTimeOut)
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
      } catch (error) {
        console.log('object :>> ', error)
        reject(error)
      }
    })
  }
  getLinkType(link, account) {
    return new Promise(async (resolve, reject) => {
      try {
        let type = '0'
        const isPhoto = link.includes('photo')
        const isAlbumOrShare = link.includes('posts')
        const isVideo = link.includes('watch') || link.includes('videos')
        const isReel = link.includes('reel')
        if (isPhoto) type = '1'
        if (isAlbumOrShare) {
          if (isProxyEnabled && process.env.PROXY_SERVER) {
            launchOptions.proxy = {
              server: process.env.PROXY_SERVER,
              username: process.env.PROXY_USERNAME || undefined,
              password: process.env.PROXY_PASSWORD || undefined,
            }
          }
          console.log('launchOptions :>> ', launchOptions)
          const browser = await playwright[browserType].launch(launchOptions)
          const context = await browser.newContext()
          const page = await this.login(context, account)
          await page.goto(link)
          await page.waitForLoadState('load')
          let isSharePageNameVisible = await page.isVisible(
            xPath.pagenameShare4,
          )
          isSharePageNameVisible ? (type = '4') : (type = '2')
          await browser.close()
        }
        if (isVideo) type = '3'
        if (isReel) type = '4'

        resolve(type)
      } catch (error) {
        console.log('object :>> ', error)
        reject(error)
      }
    })
  }
  getPageData(link) {
    let pagename = ''
    let pagenameText = ''
    console.log('link', link)
    return new Promise(async (resolve, reject) => {
      try {
        const account = await FacebookAccountModel.findOne({
          userName: 'hemeee166@outlook.com',
        })
        console.log('account', account)
        if (isProxyEnabled && process.env.PROXY_SERVER) {
          launchOptions.proxy = {
            server: process.env.PROXY_SERVER,
            username: process.env.PROXY_USERNAME || undefined,
            password: process.env.PROXY_PASSWORD || undefined,
          }
        }
        console.log('launchOptions :>> ', launchOptions)
        const browser = await playwright[browserType].launch(launchOptions)
        const context = await browser.newContext()
        context.setDefaultTimeout(browserTimeOut)

        const linkType = await this.getLinkType(link, account)
        console.log('linkType', linkType)
        const page = await this.login(context, account)
        // console.log('page', page)
        await page.goto(link)
        if (linkType == '1') {
          await page.waitForSelector(xPath.pagename)
          pagename = await page.$(xPath.pagename)
          pagenameText = await pagename.textContent()
        } else if (linkType == '2') {
          await page.waitForSelector(xPath.pagename2)
          pagename = await page.$(xPath.pagename2)
          pagenameText = await pagename.textContent()
        } else if (linkType == '3') {
          await page.waitForSelector(xPath.pagename3)
          pagename = await page.$(xPath.pagename3)
          pagenameText = await pagename.textContent()
        } else if (linkType == '4') {
          await page.waitForSelector(xPath.pagename4)
          pagename = await page.$(xPath.pagename4)
          pagenameText = await pagename.textContent()
        }
        const pageModel = await FacebookPageModel.findOne({
          name: pagenameText,
        })

        await browser.close()
        resolve({ pageModel, linkType })
      } catch (error) {
        console.log('object :>> ', error)
        reject(error)
      }
    })
  }
  getPageAccountLike(link) {
    let pagename = ''
    let pagenameText = ''
    return new Promise(async (resolve, reject) => {
      try {
        const browser = await playwright[browserType].launch({
          headless: true,
        })
        const context = await browser.newContext()
        context.setDefaultTimeout(browserTimeOut)
        const page = await context.newPage()
        await page.goto(link)
        await page.waitForSelector(xPath.nameProfile)
        pagename = await page.$(xPath.nameProfile)
        pagenameText = await pagename.textContent()
        console.log('pagenameText', pagenameText)
        await browser.close()
        resolve(pagenameText)
      } catch (error) {
        console.log('object :>> ', error)
        reject(error)
      }
    })
  }
  getPageFollower(link) {
    let like = ''
    let follower = ''
    let accFollowerText = ''
    let followedByText = ''
    let followerAcc = ''
    let likeFollowerTextDiv1 = ''
    let likeFollowerTextDiv2 = ''
    let followerTextDiv3 = ''
    let followedByTextDiv = ''
    let accFollowerTextDiv = ''
    let likeNumber
    let followerNumber
    return new Promise(async (resolve, reject) => {
      try {
        const account = await FacebookAccountModel.find({
          status: true,
        })
        // console.log('account', account[0])
        if (isProxyEnabled && process.env.PROXY_SERVER) {
          launchOptions.proxy = {
            server: process.env.PROXY_SERVER,
            username: process.env.PROXY_USERNAME || undefined,
            password: process.env.PROXY_PASSWORD || undefined,
          }
        }
        console.log('launchOptions :>> ', launchOptions)
        const browser = await playwright[browserType].launch(launchOptions)
        const context = await browser.newContext()
        context.setDefaultTimeout(browserTimeOut)
        const page = await this.login(context, account[0])
        await page.goto(link)
        await page.waitForLoadState('load')
        const followerAccVisible = await page.isVisible(xPath.followerText1)
        const followerTextVisible = await page.isVisible(xPath.followerText)
        const likeTextVisible = await page.isVisible(xPath.likeText)
        const accFollowerTextVisible = await page.isVisible(
          xPath.accFollowerText,
        )
        const followedByVisible = await page.isVisible(xPath.followedBy)
        console.log('followerAccVisible :>> ', followerAccVisible)
        console.log('followerTextVisible :>> ', followerTextVisible)
        console.log('likeTextVisible :>> ', likeTextVisible)
        console.log('accFollowerTextVisible :>> ', accFollowerTextVisible)
        console.log('followedByVisible :>> ', followedByVisible)
        if (followerTextVisible && (!followedByVisible || likeTextVisible)) {
          follower = await page.$(xPath.followerText)
          likeFollowerTextDiv2 = await follower.textContent()
          console.log('likeFollowerTextDiv2 :>> ', likeFollowerTextDiv2)
          const isDiv2Like = await utilHandler.isWordInString(
            ['likes', 'ถูกใจ'],
            likeFollowerTextDiv2,
          )
          const isDiv2Follower = await utilHandler.isWordInString(
            ['followers', ' ผู้ติดตาม'],
            likeFollowerTextDiv2,
          )
          if (isDiv2Like.length > 0) {
            likeNumber = await utilHandler.textToNumber(likeFollowerTextDiv2)
          }
          if (isDiv2Follower.length > 0) {
            followerNumber = await utilHandler.textToNumber(
              likeFollowerTextDiv2,
            )
          }
        }
        if (likeTextVisible && !followedByVisible) {
          like = await page.$(xPath.likeText)
          likeFollowerTextDiv1 = await like.textContent()
          console.log('likeFollowerTextDiv1 :>> ', likeFollowerTextDiv1)
          const isDiv1Like = await utilHandler.isWordInString(
            ['likes', 'ถูกใจ'],
            likeFollowerTextDiv1,
          )
          const isDiv1Follower = await utilHandler.isWordInString(
            ['followers', ' ผู้ติดตาม'],
            likeFollowerTextDiv1,
          )
          if (isDiv1Like.length > 0) {
            likeNumber = await utilHandler.textToNumber(likeFollowerTextDiv1)
          }
          if (isDiv1Follower.length > 0) {
            followerNumber = await utilHandler.textToNumber(
              likeFollowerTextDiv1,
            )
          }
        }
        if (followerAccVisible && !(followerTextVisible && likeTextVisible)) {
          followerAcc = await page.$(xPath.followerText1)
          followerTextDiv3 = await followerAcc.textContent()
          console.log('followerTextDiv3 :>> ', followerTextDiv3)
          const isDiv3Follower = await utilHandler.isWordInString(
            ['Followed by', ' มีผู้ติดตาม'],
            followerTextDiv3,
          )
          if (isDiv3Follower.length > 0) {
            followerNumber = await utilHandler.textToNumber(followerTextDiv3)
            likeNumber = 0
          }
        }
        if (accFollowerTextVisible && !followedByVisible) {
          accFollowerText = await page.$(xPath.accFollowerText)
          accFollowerTextDiv = await accFollowerText.textContent()
          console.log('accFollowerTextDiv :>> ', accFollowerTextDiv)
          const isAccFollowerTextDiv = await utilHandler.isWordInString(
            ['followers', ' มีผู้ติดตาม'],
            accFollowerTextDiv,
          )
          if (isAccFollowerTextDiv.length > 0) {
            followerNumber = await utilHandler.textToNumber(accFollowerTextDiv)
            likeNumber = 0
          }
        }
        if (followedByVisible) {
          followedByText = await page.$(xPath.followedBy)
          followedByTextDiv = await followedByText.textContent()
          console.log('followedByTextDiv :>> ', followedByTextDiv)
          const isFollowedByTextDiv = await utilHandler.isWordInString(
            ['Followed by ', 'มีผู้ติดตาม'],
            followerTextDiv3,
          )
          if (isFollowedByTextDiv.length > 0) {
            followerNumber = await utilHandler.textToNumber(followedByTextDiv)
            likeNumber = 0
          }
        }

        console.log('link', link)
        console.log('likeNumber', likeNumber)
        console.log('followerNumber', followerNumber)
        resolve({ likes: likeNumber || 0, follower: followerNumber || 0 })

        await browser.close()
      } catch (error) {
        console.log('object :>> ', error)
        reject(error)
      }
    })
  }
  getPageFollowerUpdate(link, platform) {
    console.log('link', link)
    let likeNumber
    let followerNumber
    // 1: page 2: accountPublic 3:accountPublic2 4:accountPublic4 5:account
    let pageType = 0
    return new Promise(async (resolve, reject) => {
      try {
        if (platform == 'TikTok') {
          const request = require('request')
          const timeoutInMilliseconds = 10 * 1000
          const opts = {
            url: link,
            timeout: timeoutInMilliseconds,
          }
          request(opts, function (err, res, body) {
            const statusCode = res.statusCode
            if (err || statusCode != 200) resolve({ likes: 0, follower: 0 })
            const resBody = res.body
            followerNumber = resBody
              ?.split(`"followerCount":"`)
              ?.pop()
              ?.split(`","followingCount"`)[0]
            likeNumber = resBody
              ?.split(`"heartCount":"`)
              ?.pop()
              ?.split(`","videoCount`)[0]
            resolve({
              likes: Number(likeNumber) || 0,
              follower: Number(followerNumber) || 0,
            })
          })
        } else if (platform == 'Facebook') {
          const account = await FacebookAccountModel.find({
            status: true,
          })
          // console.log('account', account[0])

          if (isProxyEnabled && process.env.PROXY_SERVER) {
            launchOptions.proxy = {
              server: process.env.PROXY_SERVER,
              username: process.env.PROXY_USERNAME || undefined,
              password: process.env.PROXY_PASSWORD || undefined,
            }
          }
          console.log('launchOptions :>> ', launchOptions)
          const browser = await playwright[browserType].launch(launchOptions)
          const context = await browser.newContext()
          context.setDefaultTimeout(browserTimeOut)
          const page = await this.login(context, account[0])
          await page.goto(link)
          await page.waitForLoadState('load')
          let followerTextXPath = ''
          let followerTextDiv = ''
          let likeTextXPath = ''
          let likeTextDiv = ''
          const followerText2Visible = await page.isVisible(xPath.followerText)
          console.log('followerText2Visible :>> ', followerText2Visible)
          const followerText1LeftVisible = await page.isVisible(
            xPath.followerText1Left,
          )
          console.log('followerText1LeftVisible :>> ', followerText1LeftVisible)
          const followerText2LeftVisible = await page.isVisible(
            xPath.followerText2Left,
          )
          console.log('followerText2LeftVisible :>> ', followerText2LeftVisible)
          const followerText3LeftVisible = await page.isVisible(
            xPath.followerText3Left,
          )
          console.log('followerText3LeftVisible :>> ', followerText3LeftVisible)
          const friendTextTopVisible = await page.isVisible(xPath.friendTextTop)
          if (followerText2Visible) {
            followerTextXPath = await page.$(xPath.followerText)
            followerTextDiv = await followerTextXPath.textContent()
            console.log('followerTextDiv :>> ', followerTextDiv)
            const isFollower = await utilHandler.isWordInString(
              ['followers', 'ผู้ติดตาม', 'ผู้ติดตาม'],
              followerTextDiv,
            )
            console.log('isFollower :>> ', isFollower)
            const isFollowing = await utilHandler.isWordInString(
              ['following', 'กำลังติดตาม'],
              followerTextDiv,
            )
            if (isFollower.length > 0) {
              pageType = 1
              followerTextDiv = await followerTextXPath.textContent()
              console.log('followerTextDiv :>> ', followerTextDiv)
              followerNumber = await utilHandler.textToNumber(followerTextDiv)
              console.log('followerNumberqqq :>> ', followerNumber)
              likeTextXPath = await page.$(xPath.likeText)
              likeTextDiv = await likeTextXPath.textContent()
              likeNumber = await utilHandler.textToNumber(likeTextDiv)
            } else if (isFollowing.length > 0) {
              pageType = 2
              followerTextXPath = await page.$(xPath.likeText)
              followerTextDiv = await followerTextXPath.textContent()
              followerNumber = await utilHandler.textToNumber(followerTextDiv)
            }
          }
          if (followerText1LeftVisible && pageType === 0) {
            followerTextXPath = await page.$(xPath.followerText1Left)
            followerTextDiv = await followerTextXPath.textContent()
            console.log('followerTextDiv :>> ', followerTextDiv)
            const isFollower = await utilHandler.isWordInString(
              ['Followed by', ' มีผู้ติดตาม', 'ผู้ติดตาม'],
              followerTextDiv,
            )
            if (isFollower.length > 0) {
              pageType = 3
              followerNumber = await utilHandler.textToNumber(followerTextDiv)
            }
          }
          if (followerText2LeftVisible && pageType === 0) {
            followerTextXPath = await page.$(xPath.followerText2Left)
            followerTextDiv = await followerTextXPath.textContent()
            console.log('followerTextDiv :>> ', followerTextDiv)
            const isFollower = await utilHandler.isWordInString(
              ['Followed by', ' มีผู้ติดตาม', 'ผู้ติดตาม'],
              followerTextDiv,
            )
            if (isFollower.length > 0) {
              pageType = 3
              followerNumber = await utilHandler.textToNumber(followerTextDiv)
            }
          }
          if (followerText3LeftVisible && pageType === 0) {
            followerTextXPath = await page.$(xPath.followerText3Left)
            followerTextDiv = await followerTextXPath.textContent()
            console.log('followerTextDiv :>> ', followerTextDiv)
            const isFollower = await utilHandler.isWordInString(
              ['Followed by', ' มีผู้ติดตาม', 'ผู้ติดตาม'],
              followerTextDiv,
            )
            console.log('isFollower :>> ', isFollower)
            if (isFollower.length > 0) {
              pageType = 4
              followerNumber = await utilHandler.textToNumber(followerTextDiv)
            }
          }
          if (friendTextTopVisible && pageType === 0) {
            followerTextXPath = await page.$(xPath.friendTextTop)
            followerTextDiv = await followerTextXPath.textContent()
            const isFriend = await utilHandler.isWordInString(
              ['เพื่อน', 'friend'],
              followerTextDiv,
            )
            if (isFriend.length > 0) {
              pageType = 5
              followerNumber = await utilHandler.textToNumber(followerTextDiv)
            }
          }
          console.log('pageType :>> ', pageType)
          console.log('likeNumber', likeNumber)
          console.log('followerNumber', followerNumber)
          resolve({ likes: likeNumber || 0, follower: followerNumber || 0 })

          await browser.close()
        }
      } catch (error) {
        console.log('link', link)
        resolve({ likes: 0, follower: 0 })
        // reject(error)
      }
    })
  }
  prepareContent(content) {
    return new Promise(async (resolve, reject) => {
      let retuenText = ''
      try {
        console.log('content', content)
        retuenText = content.replace(
          'ขออภัย เราพบปัญหาขณะเล่นวิดีโอนี้เรียนรู้เพิ่มเติม',
          '',
        )
        resolve(retuenText)
      } catch (error) {
        console.log('object :>> ', error)
        reject(error)
      }
    })
  }
  getTitle(content) {
    return new Promise(async (resolve, reject) => {
      let title = ''
      try {
        const splitArr = content.split(' ')
        if (splitArr[0]) {
          title = splitArr[0]
        } else {
          title = splitArr[1]
        }
        title += title.length <= 5 ? splitArr[2] : ''
        resolve(title)
      } catch (error) {
        console.log('object :>> ', error)
        reject(error)
      }
    })
  }
  getHashtag(content) {
    return new Promise(async (resolve, reject) => {
      let hashtag = ''
      try {
        const hashtagArr = content.split('#')
        hashtagArr.map(async (ht, index) => {
          if (ht && index != 0) {
            const htArr = ht.split(/……| /)
            hashtag += `#${htArr[0]} `
          }
        })
        resolve(hashtag)
      } catch (error) {
        console.log('object :>> ', error)
        reject(error)
      }
    })
  }
  getInt(text) {
    return new Promise(async (resolve, reject) => {
      try {
        const int = text.replace(/[^0-9]/g, '')
        resolve(int)
      } catch (error) {
        reject(error)
      }
    })
  }
  getCategory(text) {
    return new Promise(async (resolve, reject) => {
      try {
        switch (text) {
          case 'งานลงซ้ำได้':
            resolve(1)
            break
          case 'เรื่องประจำ':
            resolve(2)
            break
          case 'ตามเหตุการณ์':
            resolve(3)
            break
          case 'เผยแพร่ความจริง':
            resolve(4)
            break
          default:
            resolve(0)
            break
        }
      } catch (error) {
        reject(error)
      }
    })
  }
  getXPathValid(page, pathArr) {
    return new Promise(async (resolve, reject) => {
      try {
        for (let i = 0; i < pathArr.length; i++) {
          const isPathValid = await page.isVisible(pathArr[i])
          console.log('isPathValid :>> ', i, isPathValid)
          if (isPathValid) {
            resolve(pathArr[i])
            break
          } else if (i + 1 === pathArr.length) {
            // resolve(pathArr[0])
            resolve(false)
            break
          }
        }
      } catch (error) {
        console.log('object :>> ', error)
        reject(error)
      }
    })
  }
  facebookLogin(account, context, shortName) {
    return new Promise(async (resolve, reject) => {
      try {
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
        if (shortName || account.iUser) {
          cookies.push({
            name: 'i_user',
            value: shortName || account.iUser,
            path: '/',
            domain: '.facebook.com',
          })
        }
        context.addCookies(cookies)
        const page = await context.newPage()
        resolve(page)
      } catch (error) {
        console.log('object :>> ', error)
        return null
      }
    })
  }
  switchPage(page, pageName) {
    return new Promise(async (resolve, reject) => {
      try {
        await page.goto('https://business.facebook.com/')
        await page.waitForLoadState('load')
        await page.waitForTimeout(3000)
        let pageNameText = ''
        const pageNameXPath = await this.getXPathValid(page, [
          '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div/div/div[2]/div[2]/div/div/div[3]/div[1]/div[2]/div/div[1]/div',
          '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div/div/div/div/div/div[2]/div/div/div[2]/div/div/div[2]/div/div/div/div[3]/div[1]/div[2]/div/div[1]/div',
        ])
        if (pageNameXPath) {
          const tmp = await page.$(pageNameXPath)
          pageNameText = await tmp.textContent()
        }
        console.log('pageNameText :>> ', pageNameText)
        console.log('pageName :>> ', pageName)
        if (pageNameText.trim() == pageName.trim()) {
          resolve(page)
        } else {
          await page.waitForTimeout(3000)
          const selectPageXpath = await this.getXPathValid(page, [
            `//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[3]/div/div/div[1]/div/div/div[1]/div/div[2]/div/a`,
            `//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[3]/div/div/div[1]/div/div/div[1]/div/div[2]/div/div/div/div/div`,
            '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[2]/div/div/div[1]/div[1]/div/div/div[1]/div[2]/div[2]/div/div/div[2]/div[2]/div/div/div/div[2]/div[2]/div/div',
          ])
          if (selectPageXpath) {
            await page.click(selectPageXpath)
          }

          await page.waitForTimeout(1000)
          const inputMsgXpath = await this.getXPathValid(page, [
            '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[2]/div/div/div[1]/div[1]/div/div/div/div[1]/div[2]/div[1]/div/div[2]/div/div/div/div[1]/div[2]/div/div/input',
          ])
          if (inputMsgXpath) {
            const inputMsg = await page.locator(inputMsgXpath)
            await inputMsg.type(pageName)
            await page.waitForTimeout(3000)
            const btnXpath = await this.getXPathValid(page, [
              '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[2]/div/div/div[1]/div[1]/div/div/div/div[1]/div[2]/div[2]/div/div/div[2]/div[2]/div/div/div/div[2]/div[2]/div/div/div/div',
            ])
            if (btnXpath) await page.click(btnXpath)
          }
          await page.waitForTimeout(3000)
          await page.reload()
          await page.waitForLoadState('load')
          resolve(page)
        }
      } catch (error) {
        console.log('object :>> ', error)
        return null
      }
    })
  }
  plusDate(dateString, plus) {
    const [day, month, year] = dateString.split('/').map(Number) // Parse day, month, year
    const date = new Date(year, month - 1, day) // Create Date object (month is 0-based)
    date.setDate(date.getDate() + plus) // Add one day
    const newDay = String(date.getDate()).padStart(2, '0') // Ensure two-digit day
    const newMonth = String(date.getMonth() + 1).padStart(2, '0') // Ensure two-digit month
    const newYear = date.getFullYear()
    return `${newDay}/${newMonth}/${newYear}` // Return in DD/MM/YYYY format
  }
  getRandomMinutes() {
    const randomNum = Math.floor(Math.random() * 60)
    return String(randomNum).padStart(2, '0')
  }
  getRandomHour(h) {
    const rd = Math.random()
    let rdH = ''
    if (rd < 0.3) {
      rdH = parseInt(h) + 1
    } else if (rd < 0.7) {
      rdH = parseInt(h) - 1
    } else {
      rdH = parseInt(h)
    }
    return `${rdH}`
  }
  postContentScheduleMain(
    originalDateSchedule,
    contentData,
    shortName,
    mapTime,
    dateIndex,
  ) {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('contentData :>> ', contentData)
        const pageTarget = await FacebookPageModel.findOne({ shortName })
        console.log('pageTarget :>> ', pageTarget)
        const account = await FacebookAccountModel.findOne({
          _id: pageTarget.accountOwnerId,
        })
        const browser = await playwright[browserType].launch({
          headless: false,
        })
        const context = await browser.newContext()
        context.setDefaultTimeout(browserTimeOut)
        let page = await this.facebookLogin(
          account,
          context,
          pageTarget.shortName,
        )
        page = await this.switchPage(page, pageTarget.name)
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

          const elementXPath = await this.getXPathValid(page, [
            "//div[@aria-label='เขียนในกล่องโต้ตอบเพื่อเพิ่มข้อความในโพสต์ของคุณ']",
            '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div/div/div[1]/div[2]/div/div/div/div/div/div[2]/div/div[1]/div/div/div[1]/div[1]/div/div[3]/div/div[2]/div[1]/div[2]/div[1]/div/div/div[2]/div/div/div/div[1]/div[2]/div/div/div/div[1]',
          ])
          await page.locator(elementXPath).first().click()
          await page.waitForTimeout(5000)
          const inputMsg = await page.locator(
            await this.getXPathValid(page, [elementXPath]),
          )
          await inputMsg.type(contentData.msg || '')
          page.click("//input[@aria-label='กำหนดวันที่และเวลา']")
          await page.waitForTimeout(5000)
          const dataInput = await this.getXPathValid(page, [
            '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div/div/div[1]/div/div/div/div/div/div/div[2]/div/div[1]/div/div/div[1]/div[1]/div/div[5]/div/div/div[1]/div[2]/div[2]/div[2]/div[2]/div/div[2]/div/div/div/div[1]/div/div[2]/div/div/div/div[1]/div[2]/div/div/input',
            '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div/div/div[1]/div/div/div/div/div/div/div[2]/div/div[1]/div/div/div[1]/div[1]/div/div[4]/div/div/div[1]/div[2]/div[2]/div[2]/div[2]/div/div[2]/div/div/div/div[1]/div/div[2]/div/div/div/div[1]/div[2]/div/div/input',
            '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div/div/div[1]/div/div/div/div/div/div[2]/div/div/div[1]/div[1]/div[5]/div/div/div[1]/div[2]/div[2]/div[2]/div[2]/div/div[2]/div/div/div/div[1]/div/div[2]/div/div/div/div[1]/div[2]/div/div/input',
          ])

          const dateSchedule = this.plusDate(originalDateSchedule, dateIndex)
          console.log('dateSchedule :>> ', dateSchedule)
          await page.fill(dataInput, '')
          await page.fill(dataInput, dateSchedule)

          await page.waitForTimeout(2000)

          page.click("//input[@aria-label='ชั่วโมง']")
          await page.waitForTimeout(2000)
          const inputH = await page.locator(
            await this.getXPathValid(page, ["//input[@aria-label='ชั่วโมง']"]),
          )
          const inputM = await page.locator(
            await this.getXPathValid(page, ["//input[@aria-label='นาที']"]),
          )
          // await inputH.type(mapTime[0])
          await inputH.type(this.getRandomHour(mapTime[0]))
          await inputM.type(this.getRandomMinutes())
          await page.waitForTimeout(10000)
          await page.click(
            await this.getXPathValid(page, [
              '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div/div/div[1]/div/div/div/div/div/div[2]/div/div/div[1]/div[2]/div/div/div/div/div[1]/div[2]/div[2]/div/div[2]/div',
              '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div/div/div[1]/div/div/div/div/div/div/div[2]/div/div[1]/div/div/div[2]/div/div/div/div/div/div[1]/div[2]/div[2]/div/div[2]/div',
            ]),
          )
          await page.waitForTimeout(5000)

          const promoteXpath = await this.getXPathValid(page, [
            '//html/body/div[7]/div[1]/div[1]/div/div/div/div/div/div[1]/div[2]/div[1]/div/span/div',
            '//html/body/span/div/div[1]/div[1]/div/div/div/div/div/div[1]/div[2]/div[1]/div/span/div',
            '//html/body/div[8]/div[1]/div[1]/div/div/div/div/div/div[1]/div[2]/div[1]/div/span/div',
            '//html/body/div[7]/div[1]/div[1]/div/div/div/div/div[1]/div[2]/span/div',
          ])
          console.log('promoteXpath :>> ', promoteXpath)
          if (promoteXpath) {
            let isPomoteeVisible = await page.isVisible(promoteXpath)
            if (isPomoteeVisible) {
              await page.hover(promoteXpath)
              await page.waitForTimeout(1000)
              await page.click(promoteXpath)
            }
          }
          await page.waitForTimeout(20000)
          await browser.close()
          resolve()
        } else {
          await browser.close()
          resolve()
        }
      } catch (error) {
        console.log('object :>> ', error)
        reject(error)
      }
    })
  }
  async facebookPostReelSchedule(page, contentData, cr, date, mapTime) {
    return new Promise(async (resolve, reject) => {
      try {
        await page.goto('https://business.facebook.com/latest/reels_composer')
        await page.waitForTimeout(2000)
        const closeIconXpath = await this.getXPathValid(page, [
          '//html/body/div[5]/div[1]/div[1]/div/div/div/div/div/div/div[2]/div',
        ])
        if (closeIconXpath) await page.click(closeIconXpath)
        await page.waitForTimeout(5000)
        const [fileChooser] = await Promise.all([
          page.waitForEvent('filechooser'),
          page.click(
            '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div[1]/div/div/div/div/div/div/div/div[2]/div/div[1]/div/div/div[1]/div[1]/div/div/div[3]/div/div/div[2]/div[1]/div[2]/div/div/div[1]/div',
            '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div/div/div[1]/div/div/div/div/div/div[2]/div/div[1]/div/div/div[1]/div[1]/div/div/div[2]/div/div[2]/div[1]/div[2]/div/div/div[1]/div',
          ),
        ])
        await fileChooser.setFiles(contentData.files)
        await page.waitForTimeout(60000)
        const elementXPath = await this.getXPathValid(page, [
          "//div[@aria-label='อธิบายให้ผู้คนทราบว่าคลิป Reels มีเนื้อหาเกี่ยวกับอะไร']",
          "//div[@aria-label='เขียนในกล่องโต้ตอบเพื่อเพิ่มข้อความในโพสต์ของคุณ']",
        ])
        await page.locator(elementXPath).first().click()
        await page.waitForTimeout(2000)
        const inputMsg = await page.locator(
          await this.getXPathValid(page, [elementXPath]),
        )
        console.log('Cradit :>> ', cr)
        if (cr && contentData.displayName) {
          await inputMsg.type(
            `${contentData.msg} \n${cr} ${contentData.displayName}`,
          )
        } else {
          await inputMsg.type(contentData.msg)
        }
        await page.waitForTimeout(2000)
        const next1Xpath = await this.getXPathValid(page, [
          '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div/div/div[1]/div/div/div/div/div/div[2]/div/div[1]/div/div/div[2]/div/div/div/div[2]/div/div/div[2]/div',
          '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div[1]/div/div/div/div/div/div/div/div[2]/div/div[1]/div/div/div[2]/div/div/div/div[2]/div/div/div[2]/div',
        ])
        await page.click(next1Xpath)
        await page.waitForTimeout(5000)
        await page.click(next1Xpath)
        const next2Xpath = await this.getXPathValid(page, [
          '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div[1]/div/div/div/div/div/div/div/div[2]/div/div[1]/div/div/div[2]/div/div[2]/div/div[2]/div/div/div[2]/div',
        ])
        await page.click(next2Xpath)
        await page.waitForTimeout(5000)
        await page.click(next2Xpath)
        page.click(
          await this.getXPathValid(page, [
            '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div[1]/div/div/div/div/div/div/div/div[2]/div/div[1]/div/div/div[2]/div/div[2]/div/div[2]/div/div/div[2]/div',
            '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div/div/div[1]/div/div/div/div/div/div[2]/div/div[1]/div/div/div[1]/div[1]/div/div/div[1]/div/div/div[1]/div[2]/div[2]/div[2]',
            '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div/div/div[1]/div/div/div/div/div/div[2]/div/div[1]/div/div/div[1]/div[1]/div/div[3]/div[2]/div/div/div[1]/div[2]/div[2]/div[2]',
            '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div[1]/div/div/div/div/div/div/div/div[2]/div/div[1]/div/div/div[2]/div/div/div/div[2]/div/div/div[2]/div',
            '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div[1]/div/div/div/div/div/div/div/div[2]/div/div[1]/div/div/div[1]/div[1]/div/div/div/div[1]/div/div/div[2]/div[1]/div[2]/div/div[2]',
          ]),
        )
        await page.waitForTimeout(5000)
        const dataInput = await this.getXPathValid(page, [
          '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div/div/div[1]/div/div/div/div/div/div[2]/div/div[1]/div/div/div[1]/div[1]/div/div/div[1]/div/div/div[1]/div[2]/div[3]/div/div[2]/div[2]/div/div[1]/div/div[1]/div/div[2]/div/div/div/div[1]/div[2]/div/div/input',
          '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div/div/div[1]/div/div/div/div/div/div[2]/div/div[1]/div/div/div[1]/div[1]/div/div[3]/div[2]/div/div/div[1]/div[2]/div[3]/div/div[2]/div[2]/div/div/div/div[1]/div/div[2]/div/div/div/div[1]/div[2]/div/div/input',
          '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div/div/div/div/div/div/div/div/div[2]/div/div[1]/div/div/div[1]/div[1]/div/div/div/div[1]/div/div/div[2]/div[1]/div[2]/div[2]/div[1]/div[2]/div[2]/div/div/div/div[1]/div/div[2]/div/div/div/div[1]/div[2]/div/div/input',
        ])
        console.log('dateSchedule :>> ', date)
        await page.waitForTimeout(200000)
        if (!dataInput) reject('dataInput')
        await page.fill(dataInput, '')
        await page.fill(dataInput, date)
        await page.waitForTimeout(2000)
        page.click("//input[@aria-label='ชั่วโมง']")
        await page.waitForTimeout(1000)
        const inputH = await page.locator(
          await this.getXPathValid(page, ["//input[@aria-label='ชั่วโมง']"]),
        )
        const inputM = await page.locator(
          await this.getXPathValid(page, ["//input[@aria-label='นาที']"]),
        )
        await inputH.type(mapTime)
        await inputM.type(this.getRandomMinutes())

        await page.waitForTimeout(1000)
        await page.click(
          await this.getXPathValid(page, [
            '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div/div/div[1]/div/div/div/div/div/div[2]/div/div[1]/div/div/div[2]/div/div/div/div[2]/div/div/div[2]/div',
          ]),
        )
        await page.waitForTimeout(3000)
        const promoteXpath = await this.getXPathValid(page, [
          '//html/body/span/div/div[1]/div[1]/div/div/div/div/div[3]/div/div[1]/div',
          '//html/body/span/div/div[1]/div[1]/div/div/div/div/div[1]/div[2]/span/div',
          '//html/body/div[7]/div[1]/div[1]/div/div/div/div/div/div[1]/div[2]/div[1]/div/span/div',
          '//html/body/span/div/div[1]/div[1]/div/div/div/div/div/div[1]/div[2]/div[1]/div/span/div',
          '//html/body/div[8]/div[1]/div[1]/div/div/div/div/div/div[1]/div[2]/div[1]/div/span/div',
          '//html/body/div[7]/div[1]/div[1]/div/div/div/div/div[1]/div[2]/span/div',
        ])
        console.log('promoteXpath :>> ', promoteXpath)
        if (promoteXpath) {
          await page.hover(promoteXpath)
          await page.waitForTimeout(1000)
          await page.click(promoteXpath)
        }
        await page.waitForTimeout(10000)
        resolve(contentData.dir)
      } catch (error) {
        console.log('error :>> ', error)
        reject(contentData.dir)
      }
    })
  }
  postContentScheduleMainNew(contentData, pageObj, dateSchedule, mapTime) {
    return new Promise(async (resolve, reject) => {
      try {
        const pageTarget = await FacebookPageModel.findOne({
          shortName: pageObj.shortName,
        })
        const account = await FacebookAccountModel.findOne({
          _id: pageTarget.accountOwnerId,
        })
        const browser = await playwright[browserType].launch({
          headless: false, //pagepost
        })
        const context = await browser.newContext()
        context.setDefaultTimeout(browserTimeOut)
        try {
          let page = await this.facebookLogin(
            account,
            context,
            pageTarget.shortName,
          )
          page = await this.switchPage(page, pageTarget.name)
          await page.waitForTimeout(3000)
          await page.reload()
          if (
            contentData.contentType === 'img' ||
            contentData.contentType === 'video' ||
            contentData.contentType === 'album'
          ) {
            await page.goto(
              'https://business.facebook.com/latest/composer/?ref=biz_web_home_create_post&nav_ref=internal_nav&context_ref=HOME',
            )
            await page.waitForTimeout(5000)
            const fileChooserXPath = await this.getXPathValid(page, [
              '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div[1]/div/div/div/div/div/div/div[2]/div/div[1]/div/div/div[1]/div[1]/div/div[2]/div/div[2]/div[1]/div[2]/div[2]/div/div/div/div',
              "//div[@aria-label='เลือกการเพิ่มรูปภาพ']",
              '//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div[1]/div/div/div/div/div/div[2]/div/div/div[1]/div[1]/div[2]/div/div[2]/div[1]/div[2]/div[2]/div/div/div/div',
              '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div[1]/div/div/div/div/div/div[2]/div/div/div[1]/div[1]/div[2]/div/div[2]/div[1]/div[2]/div[2]/div/div/div/div',
              '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div[1]/div/div/div/div/div/div[2]/div/div/div[1]/div[1]/div[3]/div/div[2]/div[1]/div[2]/div[2]/div/div/div/div',
            ])
            await page.hover(fileChooserXPath)
            await page.waitForTimeout(5000)
            const [fileChooser] = await Promise.all([
              page.waitForEvent('filechooser'),
              page.click(fileChooserXPath),
            ])
            await fileChooser.setFiles(contentData.files.reverse())

            const elementXPath = await this.getXPathValid(page, [
              "//div[@aria-label='เขียนในกล่องโต้ตอบเพื่อเพิ่มข้อความในโพสต์ของคุณ']",
              '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div[1]/div/div/div/div/div/div[2]/div[2]/div/div[1]/div[1]/div[3]/div/div[2]/div[1]/div[2]/div[1]/div/div/div[2]/div/div/div/div[1]/div[2]/div/div/div/div[1]/div/div/div/div',
              '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div/div/div[1]/div[2]/div/div/div/div/div/div[2]/div/div[1]/div/div/div[1]/div[1]/div/div[3]/div/div[2]/div[1]/div[2]/div[1]/div/div/div[2]/div/div/div/div[1]/div[2]/div/div/div/div[1]',
              '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div[1]/div[2]/div/div/div/div/div/div[2]/div/div[1]/div/div/div[1]/div[1]/div/div[3]/div/div[2]/div[1]/div[2]/div[1]/div/div/div[2]/div/div/div[1]/div[1]/div[1]/div[2]/div/div/div/div[1]/div/div/div/div',
            ])
            await page.locator(elementXPath).first().click()
            await page.waitForTimeout(5000)
            if (contentData.msg) {
              const inputMsg = await page.locator(
                await this.getXPathValid(page, [elementXPath]),
              )
              await inputMsg.type(contentData.msg)
            }
            const scheduleBtnXPath = await this.getXPathValid(page, [
              "//input[@aria-label='กำหนดวันที่และเวลา']",
              '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div/div/div[1]/div/div/div/div/div/div[2]/div/div/div[1]/div[1]/div[5]/div/div/div[1]/div[2]/div/div[2]/div[2]',
              '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div[1]/div/div/div/div/div/div[2]/div/div/div[1]/div[1]/div[4]/div/div/div[1]/div[2]/div/div[2]/div[2]',
            ])
            if (scheduleBtnXPath) {
              page.click(scheduleBtnXPath)
            }
            await page.waitForTimeout(5000)
            const dataInput = await this.getXPathValid(page, [
              '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div[1]/div/div/div/div/div/div[2]/div/div/div[1]/div[1]/div[4]/div/div/div[1]/div[2]/div[2]/div[2]/div[2]/div/div[2]/div/div/div/div[1]/div/div[2]/div/div/div/div[1]/div[2]/div/div/input',
              '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div/div/div[1]/div/div/div/div/div/div/div[2]/div/div[1]/div/div/div[1]/div[1]/div/div[5]/div/div/div[1]/div[2]/div[2]/div[2]/div[2]/div/div[2]/div/div/div/div[1]/div/div[2]/div/div/div/div[1]/div[2]/div/div/input',
              '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div/div/div[1]/div/div/div/div/div/div/div[2]/div/div[1]/div/div/div[1]/div[1]/div/div[4]/div/div/div[1]/div[2]/div[2]/div[2]/div[2]/div/div[2]/div/div/div/div[1]/div/div[2]/div/div/div/div[1]/div[2]/div/div/input',
              '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div/div/div[1]/div/div/div/div/div/div[2]/div/div/div[1]/div[1]/div[5]/div/div/div[1]/div[2]/div[2]/div[2]/div[2]/div/div[2]/div/div/div/div[1]/div/div[2]/div/div/div/div[1]/div[2]/div/div/input',
              '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div/div/div[1]/div/div/div/div/div/div[2]/div/div/div[1]/div[1]/div[4]/div/div/div[1]/div[2]/div[2]/div[2]/div[2]/div/div[2]/div/div/div/div[1]/div/div[2]/div/div/div/div[1]/div[2]/div/div/input',
            ])

            console.log('dateSchedule :>> ', dateSchedule)
            if (!dataInput) reject('dataInput')
            await page.fill(dataInput, '')
            await page.fill(dataInput, dateSchedule)
            await page.waitForTimeout(2000)
            page.click("//input[@aria-label='ชั่วโมง']")
            await page.waitForTimeout(1000)
            const inputH = await page.locator(
              await this.getXPathValid(page, [
                "//input[@aria-label='ชั่วโมง']",
              ]),
            )
            const inputM = await page.locator(
              await this.getXPathValid(page, ["//input[@aria-label='นาที']"]),
            )
            // await inputH.type(mapTime[0])
            await inputH.type(mapTime)
            await inputM.type(this.getRandomMinutes())
            await page.waitForTimeout(1000)
            await page.click(
              await this.getXPathValid(page, [
                '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div/div/div[1]/div/div/div/div/div/div[2]/div/div/div[1]/div[2]/div/div/div/div/div[1]/div[2]/div[2]/div/div[2]/div',
                '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div/div/div[1]/div/div/div/div/div/div/div[2]/div/div[1]/div/div/div[2]/div/div/div/div/div/div[1]/div[2]/div[2]/div/div[2]/div',
              ]),
            )
            await page.waitForTimeout(3000)

            const promoteXpath0 = await this.getXPathValid(page, [
              '//html/body/div[7]/div[1]/div[1]/div/div/div/div/div[1]/div[2]/span/div',
            ])
            await page.waitForTimeout(3000)
            const promoteXpath = await this.getXPathValid(page, [
              '//html/body/span/div/div[1]/div[1]/div/div/div/div/div[3]/div/div[1]/div',
              '//html/body/span/div/div[1]/div[1]/div/div/div/div/div[1]/div[2]/span/div',
              '//html/body/div[7]/div[1]/div[1]/div/div/div/div/div/div[1]/div[2]/div[1]/div/span/div',
              '//html/body/span/div/div[1]/div[1]/div/div/div/div/div/div[1]/div[2]/div[1]/div/span/div',
              '//html/body/div[8]/div[1]/div[1]/div/div/div/div/div/div[1]/div[2]/div[1]/div/span/div',
              '//html/body/div[7]/div[1]/div[1]/div/div/div/div/div[1]/div[2]/span/div',
            ])
            console.log('promoteXpath :>> ', promoteXpath)
            if (promoteXpath) {
              let isPomoteeVisible = await page.isVisible(promoteXpath)
              if (isPomoteeVisible) {
                await page.hover(promoteXpath)
                await page.waitForTimeout(1000)
                await page.click(promoteXpath)
              }
            }
            await page.waitForTimeout(10000)
            await browser.close()

            resolve()
          } else if (contentData.contentType === 'reel') {
            await this.facebookPostReelSchedule(
              page,
              contentData,
              pageTarget.cr,
              dateSchedule,
              mapTime,
            )
            await browser.close()
            resolve()
          } else {
            await browser.close()
            resolve()
          }
        } catch (error) {
          await browser.close()
          console.log('object :>> ', error)
        }
      } catch (error) {
        console.log('object :>> ', error)
        resolve()
        // reject(error)
      }
    })
  }
  facebookPost(page, contentData, reqFuc) {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('contentData.contentType :>> ', contentData.contentType)
        if (
          contentData.contentType === 'img' ||
          contentData.contentType === 'video' ||
          contentData.contentType === 'album'
        ) {
          await page.waitForTimeout(5000)
          const fileImgInputBtn = await this.getXPathValid(page, [
            "//div[@role = 'button' and (@aria-label='รูปภาพ/วิดีโอ' or @aria-label='Photo/video')]",
          ])
          const [fileChooser] = await Promise.all([
            page.waitForEvent('filechooser'),
            page.locator(fileImgInputBtn).click(),
          ])
          if (reqFuc === 'org') {
            await fileChooser.setFiles(contentData.files.reverse())
          } else {
            await fileChooser.setFiles(contentData.files)
          }

          await page.waitForTimeout(5000)
          const inputMsg = await page.locator(
            await this.getXPathValid(page, [
              contentXPath.msgInputTextbox,
              contentXPath.msgInputTextbox1,
            ]),
          )
          await inputMsg.type(contentData.msg || '')
          await page.waitForTimeout(4000)
          const nextBtnXpath = await this.getXPathValid(page, [
            "//div[@role = 'button' and  (@aria-label='ถัดไป' or @aria-label='Next')]",
          ])
          if (nextBtnXpath) await page.click(nextBtnXpath)
          await page.waitForTimeout(1000)
          const postBtnXpath = await this.getXPathValid(page, [
            "//div[@role = 'button' and  (@aria-label='โพสต์' or @aria-label='post')]",
          ])
          if (postBtnXpath) {
            await page.click(postBtnXpath)
            await page.waitForTimeout(2000)
          }
          const isItb = await this.getXPathValid(page, [
            '//html/body/div[1]/div/div[1]/div/div[4]/div/div/div[2]/div/div/div[1]/div/div[2]/div/div/div/div[4]/div/div[1]/div[2]',
            '//html/body/div[1]/div/div/div[1]/div/div[4]/div/div[2]/div[1]/div/div[2]/div/div/div/div[4]/div/div[1]/div[2]',
            '//html/body/div[1]/div/div[1]/div/div[4]/div/div/div[1]/div/div[2]/div/div/div/form/div/div[2]/div/div/div[2]/div[3]/div',
            '//html/body/div[1]/div/div[1]/div/div[4]/div/div/div[2]/div/div/div[1]/div/div[2]/div/div/div/div/div/div/div/div[2]/div/div/div[2]/div/div/div/div/div[2]/div',
          ])
          if (isItb) await page.click(isItb)
          await page.waitForTimeout(2000)
          const setPostXpath = await this.getXPathValid(page, [
            "//div[@role = 'button' and  (@aria-label='เผยแพร่' or @aria-label='โพสต์' or @aria-label='เผยแพร่โพสต์ดั้งเดิม' or @aria-label='Post' or @aria-label='post' or @aria-label='Publish')]",
          ])
          if (setPostXpath) {
            await page.click(setPostXpath)
            await page.waitForTimeout(2000)
          }
          const isChat = await this.getXPathValid(page, [
            "//div[@role = 'button' and  (@aria-label='ไม่ใช่ตอนนี้' or @aria-label='Not now')]",
            '//html/body/div[1]/div/div[1]/div/div[4]/div/div/div[2]/div/div/div[1]/div/div[2]/div/div/div/div[4]/div/div[1]/div[2]',
          ])
          if (isChat) await page.click(isChat)
          await page.waitForTimeout(15000)
          resolve(contentData)
        } else if (contentData.contentType === 'reel') {
          await page.waitForTimeout(5000)
          await page.click(
            await this.getXPathValid(page, [contentXPath.postReelsBtn]),
          )
          await page.waitForTimeout(5000)
          const [fileChooser] = await Promise.all([
            page.waitForEvent('filechooser'),
            page
              .locator(
                await this.getXPathValid(page, [
                  "//div[@role='button'][.//span[normalize-space()='เพิ่มวิดีโอ' or normalize-space()='Add video']]",
                  '//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div[2]/div/div/div/div[2]/div/div[2]/div/div/div/div/div[2]/span[3]/div',
                  contentXPath.filetReelsInputBtn,
                  contentXPath.filetReelsInputBtn1,
                ]),
              )
              .click(),
          ])
          await fileChooser.setFiles(contentData.files)
          await page.waitForTimeout(15000)
          const nextBtnXpath = await this.getXPathValid(page, [
            "//div[@role = 'button' and  (@aria-label='ถัดไป' or @aria-label='Next')]",
            '//html/body/div[1]/div/div[1]/div/div[4]/div/div/div[1]/div/div[2]/div/div/div/div/form/div/div[1]/div/div[2]/div[2]/div/div/div/div[1]/div/div[1]/div[1]/div[2]/div/div/div[1]/div/div',
            contentXPath.reelsNext1Btn,
            contentXPath.reelsNext1Btn1,
          ])
          console.log('nextBtnXpath :>> ', nextBtnXpath)
          if (nextBtnXpath) await page.click(nextBtnXpath)
          await page.waitForTimeout(5000)
          const nextBtn2Xpath = await this.getXPathValid(page, [
            "//div[@role = 'button' and  (@aria-label='ถัดไป' or @aria-label='Next')]",
            '//html/body/div[1]/div/div[1]/div/div[4]/div/div/div[1]/div/div[2]/div/div/div/div/form/div/div[1]/div/div[2]/div[2]/div/div/div/div[1]/div/div[2]/div[2]/div/div',
            contentXPath.reelsNext2Btn,
            contentXPath.reelsNext2Btn1,
          ])
          if (nextBtn2Xpath) await page.click(nextBtn2Xpath)
          await page.waitForTimeout(5000)
          const inputMsg = await page.locator(
            await this.getXPathValid(page, [
              "//div[@role = 'textbox' and (@aria-placeholder='อธิบายคลิป Reels ของคุณ...' or @aria-placeholder='Describe your reel...')]",
              '//html/body/div[1]/div/div[1]/div/div[4]/div/div/div[1]/div/div[2]/div/div/div/div/form/div/div[1]/div/div[2]/div[2]/div/div/div/div[1]/div/div[1]/div[1]/div[2]/div/div/div/div/div[1]/div/div[1]/div[1]',
              '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[3]/form/div/div/div[1]/div/div[3]/div[1]/div[2]/div/div/div/div/div[1]/div[1]/div[2]/div/div[1]/div[1]',
              '//html/body/div[1]/div/div/div[1]/div/div[5]/div/div/div[3]/form/div/div/div[1]/div/div[3]/div[1]/div[2]/div/div/div/div/div[1]/div[1]/div[2]/div/div[1]/div[1]',
            ]),
          )
          await inputMsg.type(contentData.msg)
          await page.waitForTimeout(6000)
          const nextBtn3Xpath = await this.getXPathValid(page, [
            "//div[@role = 'button' and  (@aria-label='ถัดไป' or @aria-label='Next')]",
            '//html/body/div[1]/div/div[1]/div/div[4]/div/div/div[1]/div/div[2]/div/div/div/form/div/div[1]/div/div[2]/div[2]/div/div/div/div[1]/div/div[2]/div[2]/div[2]/div[1]',
          ])
          console.log('nextBtn3Xpath :>> ', nextBtn3Xpath)
          if (nextBtn3Xpath) await page.click(nextBtn3Xpath)
          await page.waitForTimeout(60000)
          await page.click(
            await this.getXPathValid(page, [
              "//div[@role = 'button' and  (@aria-label='เผยแพร่' or @aria-label='โพสต์' or @aria-label='เผยแพร่โพสต์ดั้งเดิม' or @aria-label='Post' or @aria-label='Publish')]",
              '//html/body/div[1]/div/div[1]/div/div[4]/div/div/div[1]/div/div[2]/div/div/div/form/div/div[2]/div/div/div[2]/div[2]/div',
              contentXPath.postReelBtn,
              contentXPath.postReelBtn1,
            ]),
          )
          await page.waitForTimeout(18000)
          resolve(contentData)
        }
      } catch (error) {
        console.log('error :>> ', error)
        reject(error)
      }
    })
  }
  facebookPostToGroup = async (page, contentData) => {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('contentData.contentType :>> ', contentData?.contentType)
        if (
          contentData.contentType === 'img' ||
          contentData.contentType === 'video' ||
          contentData.contentType === 'album'
        ) {
          await page.reload()
          await page.waitForTimeout(2000)
          const postBtn = await this.getXPathValid(page, [
            '//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div[4]/div/div/div[2]/div/div/div[1]/div[1]/div/div/div/div[1]/div',
            '//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div[2]/div/div/div[4]/div/div[2]/div/div/div[1]/div[1]/div/div/div/div[1]/div',
            '//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div[4]/div/div[2]/div/div/div[1]/div[1]/div/div/div/div[1]/div',
            '//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div[4]/div/div/div[2]/div/div/div[2]/div[1]/div/div/div/div[1]/div',
            '//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div[4]/div/div[2]/div/div/div[2]/div[1]/div/div/div/div[1]/div',
            '//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div[4]/div/div/div[2]/div/div/div[2]/div[1]/div/div/div/div[2]/div/div[2]',
            '//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div[2]/div/div/div[4]/div/div[2]/div/div/div[2]/div[1]/div/div/div/div[1]/div',
            '//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div[2]/div/div/div[4]/div/div/div[2]/div/div/div[2]/div[1]/div/div/div/div[1]/div',
          ])
          if (!postBtn) resolve()
          await page.click(postBtn)
          await page.waitForTimeout(5000)
          const inputMsg = await page.locator(
            await this.getXPathValid(page, [
              '//html/body/div[1]/div/div[1]/div/div[4]/div/div/div[1]/div/div[2]/div/div/div/div/div[1]/form/div/div[1]/div/div/div/div[2]/div[1]/div[1]/div[1]/div[1]/div/div/div[1]',
              '//html/body/div[1]/div/div[1]/div/div[4]/div/div/div[1]/div/div[2]/div/div/div/div/div[1]/form/div/div[1]/div/div/div[1]/div/div[2]/div[1]/div[1]/div[1]/div[1]/div/div/div/div/div[2]/div',
            ]),
          )
          await inputMsg.type(contentData.msg || '')
          await page.waitForTimeout(5000)
          console.log('Begin FileImgInputBtn')
          const fileImgInputBtn = await this.getXPathValid(page, [
            '//html/body/div[1]/div/div[1]/div/div[4]/div/div/div[1]/div/div[2]/div/div/div/div/div[1]/form/div/div[1]/div/div/div/div[3]/div[1]/div[2]/div[1]/div/span/div',
            '//html/body/div[1]/div/div[1]/div/div[4]/div/div/div[1]/div/div[2]/div/div/div/div/div[1]/form/div/div[1]/div/div/div[1]/div/div[3]/div[1]/div[2]/div[1]/div/span/div',
            '//html/body/div[1]/div/div[1]/div/div[4]/div/div/div[1]/div/div[2]/div/div/div/div/div[1]/form/div/div[1]/div/div/div[1]/div/div[2]/div[1]/div[1]/div[2]/div/div[1]/div/div[1]/div',
          ])
          console.log('End FileImgInputBtn')
          await page.waitForTimeout(2000)
          const [fileChooser] = await Promise.all([
            page.waitForEvent('filechooser'),
            page.locator(fileImgInputBtn).click(),
          ])

          const updatedPaths = contentData.files.map((path) => `${path}`)
          await fileChooser.setFiles(updatedPaths)
          await page.waitForTimeout(5000)
          await page.click(
            await this.getXPathValid(page, [
              "//div[@role = 'button' and  (@aria-label='โพสต์' or @aria-label='post')]",
            ]),
          )
          await page.waitForTimeout(5000)
          resolve(contentData.msg)
        } else {
          resolve()
        }
      } catch (error) {
        console.log('error :>> ', error)
        resolve(error)
      }
    })
  }
  postContentMain(contentData, pageObj) {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('contentData :>> ', contentData.msg)
        const pageTarget = await FacebookPageModel.findOne({
          shortName: pageObj.shortName,
        })
        const account = await FacebookAccountModel.findOne({
          _id: pageTarget.accountOwnerId,
        })
        const browser = await playwright[browserType].launch({
          headless: false, //pagepost
        })
        const context = await browser.newContext()
        context.setDefaultTimeout(browserTimeOut)
        let page = await this.facebookLogin(
          account,
          pageTarget.shortName,
          context,
        )
        await page.goto('https://web.facebook.com/')
        await this.facebookPost(page, contentData)
        await page.waitForTimeout(1000)
        browser.close()
        resolve(contentData.dir)
      } catch (error) {
        console.log('object :>> ', error)
        reject(error)
      }
    })
  }
  getDateList(beginDate, dateCount) {
    const result = []
    return new Promise((resolve) => {
      for (let dateIndex = 0; dateIndex < dateCount; dateIndex++) {
        const date = this.plusDate(beginDate, dateIndex)
        result.push(date)
      }
      resolve(result)
    })
  }
  async getGroupData(page) {
    return new Promise(async (resolve) => {
      try {
        const groups = await page.evaluate(() => {
          return Array.from(document.querySelectorAll('div[role="listitem"]'))
            .map((item) => {
              const linkEls = item.querySelectorAll('a[href*="/groups/"]')
              let name = ''
              let link = ''

              linkEls.forEach((a) => {
                const text = a.textContent.trim()
                if (text && text !== 'ดูกลุ่ม' && text !== 'See group') {
                  name = text
                  link = a.href
                }
              })

              if (!name && linkEls.length > 0) {
                link = linkEls[0].href
              }

              return name || link ? { name, link } : null
            })
            .filter(Boolean)
        })

        // ✅ Deduplicate by link
        const unique = []
        const seen = new Set()
        for (const g of groups) {
          if (!seen.has(g.link)) {
            seen.add(g.link)
            unique.push(g)
          }
        }

        resolve(unique)
      } catch (error) {
        console.error('Error in getGroupData:', error)
        resolve([])
      }
    })
  }

  async scraperGroupByLink(page, link) {
    try {
      return new Promise(async (resolve, reject) => {
        let groups = []
        await page.goto(link)
        await page.waitForLoadState('load')
        await page.waitForTimeout(3000)
        let index = 1
        let previouLength = 0

        let equalCount = 0
        let continueLoop = true
        try {
          while (continueLoop) {
            await page.waitForTimeout(5000)
            await page.evaluate(() => {
              window.scrollBy(0, 3000)
            })
            groups = await this.getGroupData(page)
            index++
            if (previouLength == groups.length) equalCount++
            if (equalCount === 3) continueLoop = false
            previouLength = groups.length
            console.log('previouLength :>> ', previouLength)
          }
          await page.waitForTimeout(5000)
        } catch (error) {
          console.log('error :>> ', error)
          reject()
        } finally {
          resolve(groups)
        }
      })
    } catch (error) {
      console.log('object :>> ', error)
      return null
    }
  }
  async likeContent(page) {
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
  async autoLike(page, link, maxCountReact) {
    return new Promise(async (resolve) => {
      try {
         await page.waitForTimeout(1500)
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
            const isLikeContent = await this.likeContent(page)
            if (isLikeContent) countReact++
          }
          index++
          if (index > maxCountReact + 10 || countReact == maxCountReact) {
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
  // async autoLike(page, link, maxCountReact) {
  //   return new Promise(async (resolve) => {
  //     try {
  //       await page.goto(link)
  //       await page.waitForLoadState('load')

  //       await page.evaluate(() => {
  //         window.scrollBy({ top: 550, left: 0, behavior: 'smooth' })
  //       })
  //       await page.waitForTimeout(5000)
  //       // All posts by XPath
  //       const posts = page.locator(
  //         "xpath=//div[starts-with(@data-pagelet, 'TimelineFeedUnit')]",
  //       )
  //       const count = await posts.count()

  //       console.log('posts count :>>', count)

  //       for (let i = 0; i < count; i++) {
  //         const post = posts.nth(i)

  //         // Like button inside this post (Thai or English)
  //         const likeBtn = post.locator(
  //           "xpath=.//div[(@aria-label='ถูกใจ' or @aria-label='Like') and @role='button']",
  //         )

  //         if ((await likeBtn.count()) > 0) {
  //           await likeBtn.first().click()
  //           console.log(`Clicked Like on post ${i + 1}`)
  //           await page.waitForTimeout(1000)
  //         } else {
  //           console.log(`No Like button found in post ${i + 1}`)
  //         }
  //       }
  //     } catch (error) {
  //       console.log('error :>> ', error)
  //       resolve()
  //     }
  //   })
  // }
  async comment(page, link, massage) {
    return new Promise(async (resolve) => {
      try {
        await page.goto(link)
        const isReel = link.includes('/reel/')
        await page.waitForLoadState('load')
        if (isReel) {
          const commentBtnXpath = await this.getXPathValid(page, [
            "//div[@role='button' and (contains(@aria-label,'แสดงความคิดเห็น') or contains(@aria-label,'Comment'))]",
          ])
          if (commentBtnXpath) await page.click(commentBtnXpath)
          await page.waitForTimeout(3000)
        }
        await page.waitForTimeout(2000)
        const commentXpath = [
          "//div[@role='textbox' and (contains(@aria-label,'แสดงความคิดเห็นในชื่อ') or contains(@aria-label,'Comment as'))]",
          "//div[@role='textbox' and (contains(@aria-label,'เขียนความคิดเห็น…') or contains(@aria-label,'Write a comment…'))]",
        ]
        await page.click(await this.getXPathValid(page, commentXpath))
        const inputMsg = await page
          .locator(await this.getXPathValid(page, commentXpath))
          .nth(0)
        await inputMsg.type(massage)
        await page.waitForTimeout(2000)
        await inputMsg.press('Enter')
        await page.waitForTimeout(5000)
        resolve(massage)
      } catch (error) {
        console.log('error :>> ', error)
        resolve()
      }
    })
  }
  async mainActionReact(page, account, { actionKey, link, dir }) {
    return new Promise(async (resolve) => {
      try {
        const actionObj = await actionHandler.getAction(actionKey)
        console.log('actionObj :>> ', actionObj)
        try {
          await page.goto(link)
          await page.waitForLoadState('load')
          const actionBtnXpath = await this.getXPathValid(page, [
            '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[5]/div/div/div[1]/div/div[2]/div/div[1]/div[1]',
            '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[4]/div/div/div[1]/div/div[2]/div/div[1]/div[1]',
            "//div[@role = 'button' and (@aria-label='ถูกใจ' or @aria-label='Like')]",
          ])
          if (actionObj.key === '1') {
            await page.click(actionBtnXpath)
          } else {
            await page.waitForTimeout(1000)
            await page.hover(actionBtnXpath)
            await page.waitForTimeout(1500)
            const actionPoinXpath = await this.getXPathValid(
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
        resolve()
      }
    })
  }
  async mainActionScrollLike(page, account, { actionKey, link, count }) {
    return new Promise(async (resolve) => {
      try {
        await this.autoLike(page, link, count)
      } catch (error) {
        console.log('error :>> ', error)
      } finally {
        resolve()
      }
    })
  }
  async mainActionComment(page, { massageId, link }) {
    return new Promise(async (resolve) => {
      try {
        const msgList = await MassageListModel.findOne({ _id: massageId })
        const msg = await utilHandler.getRandomArr(msgList.data.split(','), 1)
        console.log('msg :>> ', msg)
        await this.comment(page, link, msg[0])
      } catch (error) {
        console.log('error :>> ', error)
      } finally {
        resolve()
      }
    })
  }
  async mainActionShareToFeed(page, { link, msg }) {
    return new Promise(async (resolve) => {
      try {
        await page.goto(link)
        await page.waitForLoadState('load')
        const isPost = link.includes('/posts/') || link.includes('?story_fbid=')
        if (isPost) {
          await page.click(
            await this.getXPathValid(page, [
              '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[13]/div/div/div[5]/div/div/div[1]/div/div[2]/div/div[3]/div',
              '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[4]/div/div/div[1]/div/div[2]/div/div[3]/div',
              '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[5]/div/div/div[1]/div/div[2]/div/div[3]/div',
            ]),
          )
        } else {
          await page.click(
            await this.getXPathValid(page, [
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
            await this.getXPathValid(page, [
              "//div[@role = 'textbox' and (@placeholder='บอกอะไรสักหน่อยเกี่ยวกับสิ่งนี้...' or @placeholder='Say something about this...')]",
              "//div[@role = 'textbox' and (@aria-placeholder='เขียนอะไรเกี่ยวกับโพสต์นี้หน่อย (ไม่บังคับ)' or @aria-placeholder='Say something about this (optional)')]",
              '//html/body/div[1]/div/div[1]/div/div[4]/div/div/div[1]/div/div[2]/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div[1]/form/div/div/div[2]/div/div/div/div[1]/div/div[1]/div[1]',
            ]),
          )
          await inputMsg.type(msg)
        }
        await page.waitForTimeout(2000)
        await page.click(
          await this.getXPathValid(page, [
            "//div[@role = 'button' and (@aria-label='แชร์เลย' or @aria-label='Share now')]",
            '//html/body/div[1]/div/div[1]/div/div[4]/div/div/div[1]/div/div[2]/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div[1]/form/div/div/div[3]/div/div/div/div[1]/div',
          ]),
        )
        await page.waitForTimeout(6000)
        await page.goto('https://www.facebook.com/me')
        await page.waitForTimeout(3000)
      } catch (error) {
        console.log('error :>> ', error)
      } finally {
        resolve()
      }
    })
  }
  async mainActionShareToGroup(page, account, { link, amount, msg }) {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('account :>> ', account.facebookGroups)
        await page.goto(link)
        await page.waitForLoadState('load')
        const isPost = link.includes('/posts/') || link.includes('?story_fbid=')
        const groups = await utilHandler.getRandomArr(
          account.facebookGroups,
          amount,
        )
        console.log('groups :>> ', groups)
        let continueLoop = true && groups.length > 0
        let index = 0
        let countShare = 0
        while (continueLoop) {
          index++
          console.log('group :>> ', groups[index - 1])
          try {
            if (isPost) {
              await page.click(
                await this.getXPathValid(page, [
                  '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[5]/div/div/div[1]/div/div/div/div[3]/div',
                  '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[13]/div/div/div[5]/div/div/div[1]/div/div[2]/div/div[3]/div',
                  '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[4]/div/div/div[1]/div/div[2]/div/div[3]/div',
                  '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[5]/div/div/div[1]/div/div[2]/div/div[3]/div',
                ]),
              )
            } else {
              await page.click(
                await this.getXPathValid(page, [
                  xPath.shareBtn,
                  "//div[@role = 'button' and (@placeholder='แชร์' or @placeholder='Share')]",
                  '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[4]/div/div/div[1]/div/div[2]/div/div[3]/div',
                  '//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div/div[1]/div/div[2]/div/div/div[1]/div[1]/div[1]/div/div/div[2]/div/div/div/div/div/div[3]/span/div',
                ]),
              )
            }
            await page.waitForTimeout(3000)
            const shareToGroupBtn = await this.getXPathValid(page, [
              "//div[@role='button'][.//span[normalize-space()='Group' or normalize-space()='กลุ่ม']]",
            ])
            await page.waitForSelector(shareToGroupBtn)
            await page.click(shareToGroupBtn)
            await page.waitForTimeout(3000)
            const isshareContent = await utilHandler.shareContentToGroup(
              page,
              groups[index - 1],
              msg,
            )
            if (isshareContent) countShare++
            if (index == groups.length) {
              continueLoop = false
              break
            }
          } catch (error) {
            if (index == groups.length) {
              continueLoop = false
              break
            }
            await page.reload()
            await page.waitForLoadState('load')
            console.log('error :>> ', error)
          }
        }
      } catch (error) {
        console.log('error :>> ', error)
        reject(error)
      } finally {
        resolve()
      }
    })
  }
  async mainActionLikePage(page, account, { pageName, link, addFavorite }) {
    return new Promise(async (resolve) => {
      try {
        const isAccountLike = account.facebookPages?.includes(pageName)
        await page.goto(link)
        await page.waitForTimeout(5000)
        const pageLikeBtnXpath = await this.getXPathValid(page, [
          "//div[@role='button'][.//span[normalize-space()='ติดตาม' or normalize-space()='Follow']]",
          "//div[@role='button'][.//span[normalize-space()='ถูกใจ' or normalize-space()='Like']]",
        ])
        if (pageLikeBtnXpath) {
          await page.click(pageLikeBtnXpath)
          await page.waitForTimeout(5000)
        }
        await page.waitForTimeout(2000)
        const isPagedLikeBtnVisible = await this.getXPathValid(page, [
          "//div[@role='button'][.//span[normalize-space()='กำลังติดตาม' or normalize-space()='Following']]",
          "//div[@role='button'][.//span[normalize-space()='ถูกใจแล้ว' or normalize-space()='Liked']]",
        ])
        if (isPagedLikeBtnVisible && addFavorite) {
          await page.click(isPagedLikeBtnVisible)
          await page.waitForTimeout(5000)
          const addFavoriteXpath = await this.getXPathValid(page, [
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
        resolve()
      }
    })
  }
  async addFriendFunc(page) {
    return new Promise(async (resolve) => {
      const addFriendXpath =
        "//div[@role = 'button' and  (@aria-label='เพิ่มเพื่อน' or @aria-label='Add friend')]"
      const isAddFriendVisible = await page.isVisible(addFriendXpath)
      console.log('isAddFriendVisible===================>', isAddFriendVisible)
      if (isAddFriendVisible) {
        try {
          await page.click(addFriendXpath)
          await page.waitForTimeout(3000)
          resolve(isAddFriendVisible)
        } catch (error) {
          console.log('error :>> ', error)
          resolve(isAddFriendVisible)
        }
      } else {
        resolve(isAddFriendVisible)
      }
    })
  }
  async openModalOnTime(page) {
    return new Promise(async (resolve, reject) => {
      console.log('dowloadContentMain :>> ')
      const onTimeVisible = await this.getXPathValid(page, [
        '//a[@aria-label="3 ชั่วโมง" or @aria-label="4 ชั่วโมง" or @aria-label="5 ชั่วโมง" or @aria-label="6 ชั่วโมง" or @aria-label="12 ชั่วโมง" or @aria-label="1 วัน" or @aria-label="2 วัน" or @aria-label="3 วัน" or @aria-label="5 วัน"or @aria-label="6 วัน"]',
      ])
      if (onTimeVisible) {
        await page.locator(onTimeVisible).first().click()
        resolve(true)
      } else {
        resolve(false)
      }
    })
  }
  async openModalReactPost(page) {
    return new Promise(async (resolve, reject) => {
      await page.waitForTimeout(3000)
      const modalReactPostDiv = await this.getXPathValid(page, [
        '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[4]/div/div/div[1]/div/div[1]/div/div[1]/div/span/div',
      ])
      if (modalReactPostDiv) {
        await page.evaluate(async (modalReactPostDiv) => {
          const div = document.evaluate(
            modalReactPostDiv,
            document,
            null,
            XPathResult.FIRST_ORDERED_NODE_TYPE,
            null,
          ).singleNodeValue
          div.scrollBy({ top: 700, left: 0, behavior: 'smooth' })
        }, modalReactPostDiv)
        const modalRequestFriendDiv = await this.getXPathValid(page, [
          '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div',
        ])
        console.log('modalRequestFriendDiv :>> ', modalRequestFriendDiv)
        if (modalRequestFriendDiv) {
          await page.click(modalReactPostDiv)
        }
      }
      resolve()
    })
  }
  async scrollRequestFriend(page, count) {
    return new Promise(async (resolve, reject) => {
      await page.waitForTimeout(3000)
      let continueLoop = true
      let index = 1
      let requestFriendCount = 0
      try {
        while (continueLoop) {
          const requestFriendDiv = await this.getXPathValid(page, [
            '//html/body/div[6]/div[1]/div/div[2]/div/div/div',
          ])
          if (requestFriendDiv) {
            await page.evaluate(async (requestFriendDiv) => {
              const div = document.evaluate(
                requestFriendDiv,
                document,
                null,
                XPathResult.FIRST_ORDERED_NODE_TYPE,
                null,
              ).singleNodeValue
              div.scrollBy({ top: 150, left: 0, behavior: 'smooth' })
            }, requestFriendDiv)
          }
          await page.waitForTimeout(2000)
          const isRequestFriend = await this.addFriendFunc(page)
          if (isRequestFriend) requestFriendCount++
          if (index == 15 || requestFriendCount == count) break
          index++
        }
      } catch (error) {
        console.log('error :>> ', error)
      } finally {
        resolve(requestFriendCount)
      }
    })
  }
  async requestFriend(page, link, maxCountReactAddFriend) {
    return new Promise(async (resolve) => {
      try {
        console.log('link :>> ', link)
        let continueLoop = true
        let index = 0
        let countReact = 0
        if (link) {
          await page.goto(link)
          await page.waitForLoadState('load')
          let continueLoopSc = true
          let loopCountSC = 0
          while (continueLoopSc) {
            await page.evaluate(() => {
              window.scrollBy({ top: 500, left: 0, behavior: 'smooth' })
            })
            const isOpenModalOnTime = await this.openModalOnTime(page)
            console.log('isOpenModalOnTime :>> ', isOpenModalOnTime)
            if (isOpenModalOnTime) {
              continueLoopSc = false
              await this.openModalReactPost(page)
              const requestCount = await this.scrollRequestFriend(
                page,
                maxCountReactAddFriend,
              )
              console.log('requestCount :>> ', requestCount)
            } else if (loopCountSC == 15) {
              break
            }
            await page.waitForTimeout(1000)
            loopCountSC++
          }
          resolve()
        } else {
          await page.goto('https://web.facebook.com/friends/suggestions')
          await page.waitForLoadState('load')
          while (continueLoop) {
            await page.waitForTimeout(1500)
            await page.evaluate(() => {
              window.scrollBy({ top: 250, left: 0, behavior: 'smooth' })
            })
            const isAddFriend = await this.addFriendFunc(page)
            if (isAddFriend) countReact++
            index++
            if (index == 10 || countReact == maxCountReactAddFriend) {
              continueLoop = false
              resolve()
            }
          }
        }
      } catch (error) {
        console.log('error :>> ', error)
        resolve()
      }
    })
  }
  async mainActionRoutineFlow(page, { routineModel }) {
    return new Promise(async (resolve) => {
      try {
        if (routineModel.isLikeActive) {
          const linkLike = await utilHandler.getRandomArr(
            routineModel.likeLink.split(','),
            1,
          )
          await this.autoLike(page, linkLike[0], routineModel.likeAmount)
        }
        if (routineModel.isRequestFriendActive) {
          const requestFriendLink =
            routineModel.requestFriendLink?.length > 0
              ? routineModel.requestFriendLink.split(',')
              : []
          const rqLink = await utilHandler.getRandomArr(requestFriendLink, 1)
          await this.requestFriend(
            page,
            rqLink[0],
            routineModel.requestFriendAmount,
          )
        }
        if (routineModel.isCommentActive) {
          const commentLink =
            routineModel.requestFriendLink?.length > 0
              ? routineModel.requestFriendLink
              : []
          const cmLink = await utilHandler.getRandomArr(commentLink)
          const msgList = await MassageListModel.findOne({
            _id: routineModel.massageId,
          })
          const msg = await utilHandler.getRandomArr(msgList.data.split(','), 1)
          await this.comment(page, cmLink[0], msg[0])
        }
        if (routineModel.isShareActive) {
          const shareLink =
            routineModel.shareLink?.length > 0
              ? routineModel.shareLink.split(',')
              : []
          const sLink = await utilHandler.getRandomArr(shareLink)
          const sMsgList = await MassageListModel.findOne({
            _id: routineModel.shareMassageId,
          })
          const msg = await utilHandler.getRandomArr(
            sMsgList.data.split(','),
            1,
          )
          await this.mainActionShareToFeed(page, {
            link: sLink[0],
            msg: msg[0],
          })
        }
      } catch (error) {
        console.log('error :>> ', error)
      } finally {
        resolve()
      }
    })
  }
  async mainActionPostContentSchedule(page, { routineModel }) {
    return new Promise(async (resolve) => {
      try {
        if (routineModel.isLikeActive) {
          const linkLike = await utilHandler.getRandomArr(
            routineModel.likeLink.split(','),
            1,
          )
          await this.autoLike(page, linkLike[0], routineModel.likeAmount)
        }
        if (routineModel.isRequestFriendActive) {
          const rqLink = await utilHandler.getRandomArr(
            routineModel.requestFriendLink.split(','),
            routineModel.requestFriendAmount,
          )
          await this.requestFriend(
            page,
            rqLink[0],
            routineModel.requestFriendAmount,
          )
        }
        if (routineModel.isCommentActive) {
          const cmLink = await utilHandler.getRandomArr(
            routineModel.commentLink.split(','),
          )
          const msgList = await MassageListModel.findOne({
            _id: routineModel.massageId,
          })
          const msg = await utilHandler.getRandomArr(msgList.data.split(','), 1)
          await this.comment(page, cmLink[0], msg[0])
        }
        if (routineModel.isShareActive) {
          const sLink = await utilHandler.getRandomArr(
            routineModel.shareLink.split(','),
          )
          const sMsgList = await MassageListModel.findOne({
            _id: routineModel.shareMassageId,
          })
          const msg = await utilHandler.getRandomArr(
            sMsgList.data.split(','),
            1,
          )
          await this.mainActionShareToFeed(page, {
            link: sLink[0],
            msg: msg[0],
          })
        }
      } catch (error) {
        console.log('error :>> ', error)
      } finally {
        resolve()
      }
    })
  }
  async dowloadCloneContentReelFacebook(page, pageDetail, content) {
    let data = {}
    const files = []
    const dirDate = await utilHandler.getDirDirDate()
    const dir = await utilHandler.mkDir(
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
  async removeMultipleTexts(str, textsToRemove) {
    textsToRemove.forEach((text) => {
      str = str.replace(new RegExp(text, 'g'), '')
    })
    return str
  }
  extractVisibleText(input, beginTexts) {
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
  async getPostMessage(page, xpathExpression) {
    return new Promise(async (resolve, reject) => {
      try {
        await page.waitForSelector(xpathExpression)
        const result = await page.evaluate((xpathExpression) => {
          const extractTextWithEmoji = (element) => {
            if (!element) return null

            const duplicateText = []
            const aLElement = Array.from(
              element.querySelectorAll('[dir="auto"]'),
            )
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
        const textRemoveLink = this.extractVisibleText(result, beginTexts)
        console.log('textRemoveLink :>> ', textRemoveLink)
        const textProcess = this.removeMultipleTexts(
          textRemoveLink,
          textsToRemove,
        )
        console.log('textProcess :>> ', textProcess)
        resolve(textProcess)
      } catch (error) {
        console.error('Error in getInfoByLink:', error)
        reject(error)
      }
    })
  }
  async getPostMessageIG(page, xpathExpression) {
    return new Promise(async (resolve, reject) => {
      try {
        await page.waitForSelector(xpathExpression)
        const msg = await page.$(xpathExpression)
        const message = msg ? await msg.innerText() : '-'

        console.log('message :>> ', message)
        const textRemoveLink = this.extractVisibleText(message, beginTexts)
        const textProcess = this.removeMultipleTexts(
          textRemoveLink,
          textsToRemove,
        )
        console.log('textProcess :>> ', textProcess)

        resolve(textProcess)
      } catch (error) {
        console.error('Error in getInfoByLink:', error)
        reject(error)
      }
    })
  }
  async getPostPhotoInfo(page) {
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
          message = await this.getPostMessage(page, msgPath)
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
            if (
              firstCommentText == 'Author' ||
              firstCommentText == 'ผู้เขียน'
            ) {
              firstCommentMsg = await this.getPostMessage(
                page,
                firstCommentMsgPath,
              )
            } else {
              firstCommentMsgOther = await this.getPostMessage(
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
  async getPostInfo(page) {
    return new Promise(async (resolve, reject) => {
      try {
        let message = ''
        let like = 0
        let msg = ''
        let likeLocate = ''
        let firstCommentMsg = ''
        let firstCommentMsgOther = ''

        const msgOrg = await utilHandler.getXPathValid(page, [
          '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[3]/blockquote/span/div[2]/div/span/div[2]',
        ])
        console.log('msgOrg :>> ', msgOrg)
        if (msgOrg) await page.click(msgOrg)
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
          message = await this.getPostMessage(page, msgPath)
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
            if (
              firstCommentText == 'Author' ||
              firstCommentText == 'ผู้เขียน'
            ) {
              // firstCommentMsg = await firstCommentMsgLocate.textContent()
              firstCommentMsg = await this.getPostMessage(
                page,
                firstCommentMsgPath,
              )
            } else {
              // firstCommentMsgOther = await firstCommentMsgLocate.textContent()
              firstCommentMsgOther = await this.getPostMessage(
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
  async getReelInfoFacebook(page) {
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
          message = await this.getPostMessageIG(page, msgPath)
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
  async dowloadCloneContentPhoto(page, pageDetail, content) {
    let data = {}
    const files = []
    let countContent = 0
    return new Promise(async (resolve, reject) => {
      try {
        console.log('=== Single ===')
        const dirDate = await utilHandler.getDirDirDate()
        // const dir = await mkDir(`public/${pageDetail.type}/${dirDate}`)
        const dir = await utilHandler.mkDir(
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
  async dowloadCloneContent(page, pageDetail, content) {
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
            '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[3]/div/div[1]',
            '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[3]/div[3]',
            '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[3]/div[3]/div[1]/a/div[1]/div/div/div',
          ]),
        )

        await imageParentDiv.waitFor({ state: 'visible' }).catch((error) => {
          console.error('Caught error:', error)
        })
        const imgHref = await imageParentDiv.locator('a')
        const imgHrefCount = await imgHref.count()
        const dirDate = await utilHandler.getDirDirDate()
        console.log('imgHrefCount :>> ', imgHrefCount)
        if (imgHrefCount > 1 && imgHrefCount <= 20) {
          console.log('=== Multiple ===')
          const dir = await utilHandler.mkDir(
            `public/Facebook/album/${pageDetail.type}/${content.pageShortName}/${dirDate}`,
          )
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
          if (contConntentHint)
            countContent = imgHrefCount + contConntentHint - 1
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
                  await this.getXPathValid(page, [nextPhotoXpath]),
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
          const dir = await utilHandler.mkDir(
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
  async dowloadCloneContentMain(page, pageDetail, content) {
    return new Promise(async (resolve) => {
      let dir = ''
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
          const postInfo = await this.getReelInfoFacebook(page)
          console.log('postInfo :>> ', postInfo)
          const dataReturn = await this.dowloadCloneContentReelFacebook(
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
          const postInfo = await this.getPostPhotoInfo(page)
          console.log('postInfo :>> ', postInfo)
          if (postInfo.like >= 0) {
            const dataReturn = await this.dowloadCloneContentPhoto(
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
          const postInfo = await this.getPostInfo(page)
          console.log('postInfo :>> ', postInfo)
          if (postInfo.like >= 0) {
            const dataReturn = await this.dowloadCloneContent(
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
  async getLinkTypeByLink(link) {
    if (link.includes('/reel') || link.includes('/video')) return 'reel' //if i tiktok platform video can contain over 90 s'
    if (link.includes('/videos')) return 'video'
    if (link.includes('/photo')) return 'album'
    return ''
  }
  async mainActionCloneAcount(page, account, { cloneTarget }) {
    return new Promise(async (resolve) => {
      try {
        const name = await utilHandler.getRandomArr(cloneTarget.split(','), 1)
        console.log('name :>> ', name)
        const pageDetail = await FacebookPageCloneTargetModel.findOne({
          name: name[0],
        })
        console.log('pageDetail :>> ', pageDetail)
        const links = await utilHandler.scraperLink(page, pageDetail.link, 2)
        const link = await utilHandler.getRandomArr(links, 1)
        console.log('link :>> ', link)
        const contentType = await this.getLinkTypeByLink(link[0])
        console.log('contentType :>> ', contentType)
        const content = await CloneContentDataModel.findOneAndUpdate(
          { link: link[0] },
          {
            pageName: pageDetail.name,
            link: link[0],
            contentType,
            pageShortName: pageDetail.shortName,
            type: pageDetail.type,
            platform: pageDetail.platform,
          },
          {
            upsert: true,
            returnOriginal: false,
          },
        )
        const dowloadContent = await this.dowloadCloneContentMain(
          page,
          pageDetail,
          content,
        )
        if (dowloadContent.finished) {
          await page.goto('https://web.facebook.com/')
          await page.waitForLoadState('load')
          const postRes = await this.facebookPost(page, dowloadContent, 'clone')
          console.log('postRes :>> ', postRes)
        }

        console.log('result :>> ', dowloadContent)
      } catch (error) {
        console.log('error :>> ', error)
      } finally {
        resolve()
      }
    })
  }
  async mainActionPostToGroup(
    page,
    account,
    { contentData, targetGroupAmount },
  ) {
    return new Promise(async (resolve) => {
      try {
        const groups = await utilHandler.getRandomArr(
          account.facebookGroupObj,
          targetGroupAmount,
        )
        for (const [index, group] of groups.entries()) {
          console.log('group :>> ', index + ' : ' + group.name)
          await page.goto(group.link)
          await page.waitForLoadState('load')
          await this.facebookPostToGroup(page, contentData)
          await page.waitForTimeout(1000)
        }
      } catch (error) {
        console.log('error :>> ', error)
      } finally {
        resolve(contentData)
      }
    })
  }
  async processItem(index, account, info) {
    return new Promise(async (resolve, reject) => {
      if (isProxyEnabled && process.env.PROXY_SERVER) {
        launchOptions.proxy = {
          server: process.env.PROXY_SERVER,
          username: process.env.PROXY_USERNAME || undefined,
          password: process.env.PROXY_PASSWORD || undefined,
        }
      }
      console.log('launchOptions :>> ', launchOptions)
      const browser = await playwright[browserType].launch(launchOptions)
      const context = await browser.newContext()
      context.setDefaultTimeout(browserTimeOut)
      try {
        if (index + 1 > concurrencyLimit) await delay(5000)
        console.log(`Processed item: ${index} | ${account.fullName}`)
        const page = await this.facebookLogin(account, context)
        switch (info.action) {
          case 'reactPost':
            await this.mainActionReact(page, account, info)
            break
          case 'scrollLike':
            await this.mainActionScrollLike(page, account, info)
            break
          case 'shareToFeed':
            await this.mainActionShareToFeed(page, info)
            break
          case 'shareToGroup':
            await this.mainActionShareToGroup(page, account, info)
            break
          case 'likePage':
            await this.mainActionLikePage(page, account, info)
            break
          case 'comment':
            await this.mainActionComment(page, info)
            break
          case 'routineFlow':
            await this.mainActionRoutineFlow(page, info)
            break
          case 'contentCalendar':
            await this.mainActionRoutineFlow(page, info)
            break
          case 'cloneAc':
            await this.mainActionCloneAcount(page, account, info)
            break
          case 'postToGroup':
            await this.mainActionPostToGroup(page, account, info)
            break
          default:
            break
        }
        resolve(account.fullName)
      } catch (error) {
        console.log('object :>> ', error)
        reject(error)
      } finally {
        browser.close()
      }
    })
  }
  async runWithConcurrency(accounts, info) {
    const results = []
    const executing = new Set()
    for (const [index, account] of accounts.entries()) {
      const promise = this.processItem(index, account, info).then((result) => {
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

  async contentCalendar(info) {
    const results = []
    const executing = new Set()
    for (const [index, account] of accounts.entries()) {
      const promise = this.processItem(index, account, info).then((result) => {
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
}
module.exports = FacebookBotHandler
