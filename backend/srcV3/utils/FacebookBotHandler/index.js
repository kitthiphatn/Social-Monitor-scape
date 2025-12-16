const browserTimeOut = 10 * 10 * 1000
const xPath = require('./XPath')
const FacebookAccountModel = require('@models/facebookAccount')
const UtilHandler = require('@utils/UtilHandler')
const contentXPath = require('@utils/XpathPostContent')
const FacebookPageModel = require('@models/facebookPage')
const playwright = require('playwright')
const browserType = 'chromium'
const headlessBrowser = false

const utilHandler = new UtilHandler()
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
          const browser = await playwright[browserType].launch({
            headless: headlessBrowser,
          })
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
        const browser = await playwright[browserType].launch({
          headless: headlessBrowser,
        })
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
        const browser = await playwright[browserType].launch({
          headless: headlessBrowser,
        })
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
          const browser = await playwright[browserType].launch({
            headless: headlessBrowser,
          })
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
          await inputMsg.type(contentData.msg)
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
        await page.waitForTimeout(1000)
        await page.reload()
        if (
          contentData.contentType === 'img' ||
          contentData.contentType === 'video' ||
          contentData.contentType === 'album'
        ) {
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
          const inputMsg = await page.locator(
            await this.getXPathValid(page, [elementXPath]),
          )
          await inputMsg.type(contentData.msg)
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
            await this.getXPathValid(page, ["//input[@aria-label='ชั่วโมง']"]),
          )
          const inputM = await page.locator(
            await this.getXPathValid(page, ["//input[@aria-label='นาที']"]),
          )
          // await inputH.type(mapTime[0])
          await inputH.type(this.getRandomHour(mapTime[0]))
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
        } else {
          await browser.close()
          resolve()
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
          await inputMsg.type(contentData.msg)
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
            "//div[@role = 'button' and  (@aria-label='โพสต์' or @aria-label='post')]",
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
          await page.waitForTimeout(60000)
          await page.click(
            await this.getXPathValid(page, [
              "//div[@role = 'button' and  (@aria-label='เผยแพร่' or @aria-label='Publish')]",
              '//html/body/div[1]/div/div[1]/div/div[4]/div/div/div[1]/div/div[2]/div/div/div/div/form/div/div[1]/div/div[2]/div[2]/div/div/div/div[1]/div/div[2]/div[2]/div[2]/div[1]',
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
}
module.exports = FacebookBotHandler
