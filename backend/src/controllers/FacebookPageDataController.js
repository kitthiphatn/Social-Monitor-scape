const { chromium } = require('playwright')
const playwright = require('playwright')
const isProxyEnabled = process.env.PROXY_ENABLE === 'true'
const launchOptions = {
  headless: false,
  executablePath: process.env.executablePath,
}
const BaseController = require('@controllers/BaseController')
const ErrorHandler = require('@utils/ErrorHandler')
const UtilHandler = require('@utils/UtilHandler')
const FacebookAccountModel = require('@models/facebookAccount')
const FacebookPageModel = require('@models/facebookPage')

const FacebookBotHandler = require('@utils/FacebookBotHandler')
const FacebookPageDataModel = require('@models/facebookPageData')
const xPath = require('@utils/FacebookBotHandler/XPath')

const errHandler = new ErrorHandler()
const utilHandler = new UtilHandler()
const facebookBotHandler = new FacebookBotHandler()
const delayTime = 10 * 1000

const headlessBrowser = false

const delay = (time) => {
  return new Promise((resolve) => setTimeout(resolve, time))
}

class FacebookPageDataController extends BaseController {
  static async getFacebookPageData(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const result = await FacebookPageDataModel.find()

      return result
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }

  static async getFacebookPageDataById(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin', 'user'])
      const id = req.params.id
      const result = await FacebookPageDataModel.findOne({ _id: id })

      return result
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }

  static async getFacebookPageDataByPageId(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin', 'user'])
      const id = req.params.id
      const result = await FacebookPageDataModel.find({ pageId: id }).sort({
        date: -1,
      })

      return result
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }

  static async createFacebookPageData(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin'])
      const { body } = req
      const user = new FacebookPageDataModel(body)
      console.log('user', user)
      const result = await user.save()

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
      const data = await FacebookPageDataModel.findOneAndUpdate(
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
      const data = await FacebookPageDataModel.findOneAndDelete({ _id: id })

      return data
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }

  static async getFacebookPageDataByPageLink(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin', 'user'])
      const { body } = req
      const { links, date, pagename } = body
      const createData = new Date(date)
      const account = await FacebookAccountModel.findOne({
        userName: 'dek1mill_03@outlook.com',
      })
      const dataReturn = []
      await Promise.all(
        links.map(async (link, index) => {
          const linkType = await facebookBotHandler.getLinkType(link, account)
          console.log('linkType', linkType)
          utilHandler.delay((index + 1) * delayTime)
          try {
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
            const page = await facebookBotHandler.login(context, account)
            await page.goto(link)
            let content
            let contentText = ''
            let likeText = ''
            let commentText = ''
            let shareText = ''
            let viewText = ''
            let pagenameShare = ''
            let pagenameShareText = ''
            let facebookPage = ''
            let like = ''
            let share = ''
            let comment = ''
            let view = ''
            let isSeemore = ''
            let hashtag = ''
            let title = ''

            // 1 picture
            // 2 album
            // 3 video
            // 4 share
            // return null
            if (linkType == '1') {
              facebookPage = await FacebookPageModel.findOne({
                shortName: pagename,
              })
              like = await page.$(xPath.like)
              likeText = like ? await like.textContent() : '0'
              comment = await page.$(xPath.comment)
              commentText = comment ? await comment.textContent() : '0'
              share = await page.$(xPath.share)
              shareText = share ? await share.textContent() : '0'
              if (shareText === '0') {
                share = await page.$(xPath.shareNoneComment)
                shareText = share ? await share.textContent() : '0'
              }
              isSeemore = await page.isVisible(xPath.seemore)
              if (isSeemore) {
                await page.click(xPath.seemore)
              }
              content = await page.$(xPath.content)
              contentText = await content.textContent()
              hashtag = await facebookBotHandler.getHashtag(contentText)
              title = await facebookBotHandler.getTitle(contentText)
            } else if (linkType == '2') {
              facebookPage = await FacebookPageModel.findOne({
                shortName: pagename,
              })
              content = await page.$(xPath.content2)
              const tempText = await content.textContent()
              contentText = await facebookBotHandler.prepareContent(tempText)
              hashtag = await facebookBotHandler.getHashtag(contentText)
              title = await facebookBotHandler.getTitle(contentText)

              let isLikeVisible = await page.isVisible(xPath.like2)
              const maxScrolls = 1
              const scrollInterval = 5000
              let scrolls = 0

              while (!isLikeVisible && scrolls < maxScrolls) {
                // Scroll down the page
                await page.evaluate(() => {
                  window.scrollBy(0, window.innerHeight)
                })

                isLikeVisible = await page.$(xPath.like2)

                if (!isLikeVisible) {
                  await page.waitForTimeout(scrollInterval)
                  scrolls++
                }
              }
              if (isLikeVisible) {
                like = await page.$(xPath.like2)
                likeText = like ? await like.textContent() : '0'
                comment = await page.$(xPath.comment2)
                commentText = comment ? await comment.textContent() : '0'
                share = await page.$(xPath.share2)
                shareText = share ? await share.textContent() : '0'
                if (shareText === '0') {
                  share = await page.$(xPath.shareNoneComment2)
                  shareText = share ? await share.textContent() : '0'
                }
              }
            } else if (linkType == '3') {
              facebookPage = await FacebookPageModel.findOne({
                shortName: pagename,
              })
              like = await page.$(xPath.like3)
              likeText = like ? await like.textContent() : '0'
              comment = await page.$(xPath.comment3)
              commentText = comment ? await comment.textContent() : '0'
              view = await page.$(xPath.view3)
              viewText = view ? await view.textContent() : '0'
              isSeemore = await page.isVisible(xPath.seemore)
              if (isSeemore) {
                await page.click(xPath.seemore)
              }
              content = await page.$(xPath.content3)
              contentText = await content.textContent()
              hashtag = await facebookBotHandler.getHashtag(contentText)
              title = await facebookBotHandler.getTitle(contentText)
            } else if (linkType == '4') {
              pagenameShare = await page.$(xPath.pagenameShare4)
              pagenameShareText = await pagenameShare.textContent()
              facebookPage = await FacebookPageModel.findOne({
                shortName: pagename,
              })
              like = await page.$(xPath.like2)
              likeText = like ? await like.textContent() : '0'
              comment = await page.$(xPath.comment2)
              commentText = comment ? await comment.textContent() : '0'
              share = await page.$(xPath.share2)
              shareText = share ? await share.textContent() : '0'
              if (shareText === '0') {
                share = await page.$(xPath.shareNoneComment2)
                shareText = share ? await share.textContent() : '0'
              }
              // view = await page.$(xPath.view2)
              // viewText = view ? await view.textContent() : '0'
              // isSeemore = await page.isVisible(xPath.seemore2)
              // if (isSeemore) {
              //   await page.click(xPath.seemore2)
              // }

              content = await page.$(xPath.content4)
              const tempText = await content.textContent()
              contentText = await facebookBotHandler.prepareContent(tempText)
              hashtag = await facebookBotHandler.getHashtag(contentText)
              title = await facebookBotHandler.getTitle(contentText)
            }

            const facebookData = {
              title: title,
              detail: contentText,
              linkPost: link,
              type: linkType,
              pageId: facebookPage._id.toString(),
              hashtag: hashtag,
              like: await facebookBotHandler.getInt(likeText),
              comment: await facebookBotHandler.getInt(commentText),
              share: await facebookBotHandler.getInt(shareText),
              view: await facebookBotHandler.getInt(viewText),
              date: createData || new Date(),
              pagenameShare: pagenameShareText,
            }
            console.log('facebookData', facebookData)

            await browser.close()

            const data = new FacebookPageDataModel(facebookData)
            const result = await data.save()
            dataReturn.push(result)
          } catch (error) {
            console.log('error', error)
          }
        }),
      )

      return dataReturn
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }

  static async getFacebookPageDataByJsonData(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin', 'user'])
      const { body } = req
      const datas = body
      console.log('datas', datas)
      const account = await FacebookAccountModel.findOne({
        userName: 'dek1mill_03@outlook.com',
      })
      const dataReturn = []

      await Promise.all(
        datas.map(async (data, index) => {
          await delay((index + 1) * delayTime)
          console.log('data.linkPost', data.linkPost)
          const createData = new Date(data.datePost)
          const linkType = await facebookBotHandler.getLinkType(
            data.linkPost,
            account,
          )
          console.log('linkType', linkType)
          utilHandler.delay((index + 1) * delayTime)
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
          const page = await facebookBotHandler.login(context, account)
          await page.goto(data?.linkPost)
          let likeText = ''
          let commentText = ''
          let shareText = ''
          let viewText = ''
          let pagenameShare = ''
          let pagenameShareText = ''
          let facebookPage = ''
          let like = ''
          let share = ''
          let comment = ''
          let view = ''

          // 1 picture
          // 2 album
          // 3 video
          // 4 share
          // return null
          if (linkType == '1') {
            facebookPage = await FacebookPageModel.findOne({
              pageName: data.pageName,
            })
            like = await page.$(xPath.like)
            likeText = like ? await like.textContent() : '0'
            comment = await page.$(xPath.comment)
            commentText = comment ? await comment.textContent() : '0'
            share = await page.$(xPath.share)
            shareText = share ? await share.textContent() : '0'
            if (shareText === '0') {
              share = await page.$(xPath.shareNoneComment)
              shareText = share ? await share.textContent() : '0'
            }
          } else if (linkType == '2') {
            facebookPage = await FacebookPageModel.findOne({
              pageName: data.pageName,
            })
            let isLikeVisible = await page.isVisible(xPath.like2)
            const maxScrolls = 1
            const scrollInterval = 5000
            let scrolls = 0

            while (!isLikeVisible && scrolls < maxScrolls) {
              // Scroll down the page
              await page.evaluate(() => {
                window.scrollBy(0, window.innerHeight)
              })

              isLikeVisible = await page.$(xPath.like2)

              if (!isLikeVisible) {
                await page.waitForTimeout(scrollInterval)
                scrolls++
              }
            }
            if (isLikeVisible) {
              like = await page.$(xPath.like2)
              likeText = like ? await like.textContent() : '0'
              comment = await page.$(xPath.comment2)
              commentText = comment ? await comment.textContent() : '0'
              share = await page.$(xPath.share2)
              shareText = share ? await share.textContent() : '0'
              if (shareText === '0') {
                share = await page.$(xPath.shareNoneComment2)
                shareText = share ? await share.textContent() : '0'
              }
            }
          } else if (linkType == '3') {
            facebookPage = await FacebookPageModel.findOne({
              pageName: data.pageName,
            })
            like = await page.$(xPath.like3)
            likeText = like ? await like.textContent() : '0'
            comment = await page.$(xPath.comment3)
            commentText = comment ? await comment.textContent() : '0'
            view = await page.$(xPath.view3)
            viewText = view ? await view.textContent() : '0'
          } else if (linkType == '4') {
            pagenameShare = await page.$(xPath.pagenameShare4)
            pagenameShareText = await pagenameShare.textContent()
            facebookPage = await FacebookPageModel.findOne({
              pageName: data.pageName,
            })
            like = await page.$(xPath.like2)
            likeText = like ? await like.textContent() : '0'
            comment = await page.$(xPath.comment2)
            commentText = comment ? await comment.textContent() : '0'
            share = await page.$(xPath.share2)
            shareText = share ? await share.textContent() : '0'
            if (shareText === '0') {
              share = await page.$(xPath.shareNoneComment2)
              shareText = share ? await share.textContent() : '0'
            }
          }

          const facebookData = {
            title: data.title,
            detail: data.detail,
            linkPost: data.linkPost,
            linkInfo: data.linkInfo,
            type: linkType,
            pageId: facebookPage._id.toString(),
            pageType: facebookPage.type,
            pageShortName: facebookPage.shortName,
            hashtag: data.hashtag,
            like: await facebookBotHandler.getInt(likeText),
            comment: await facebookBotHandler.getInt(commentText),
            share: await facebookBotHandler.getInt(shareText),
            view: await facebookBotHandler.getInt(viewText),
            date: createData || new Date(),
            pagenameShare: pagenameShareText,
            ircPlan: data.ircPlan,
            category: await facebookBotHandler.getCategory(data.category),
            subject: data.subject,
            targetGroup: data.targetGroup,
            topic: data.topic,
            dimension: 1,
            targetType: data.targetType,
            MRType: data.MRType,
            platform: data.platform,
            MType: data.MType,
            MTarget: data.MTarget,
            MPlatform: data.MPlatform,
            MOwner: data.MOwner,
            MDetail: data.MDetail,
            MLink: data.MLink,
            MDate: data.MDate,
          }
          console.log('facebookData', facebookData)

          await browser.close()

          const model = new FacebookPageDataModel(facebookData)
          const result = await model.save()
          dataReturn.push(result)
        }),
      )

      return dataReturn
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }

  static async getSummaryFacebookPageData(req, res) {
    try {
      await super.checkTokenAvailable(req, ['system', 'admin', 'user'])
      const { body } = req
      const { fromeDate, toDate, pagename } = body
      const frome = new Date(fromeDate)
      const to = new Date(toDate)
      let total = 0
      let totalThaidee = 0
      let totalThaideeLike = 0
      let totalThaideeComment = 0
      let totalThaideeShare = 0
      let totalRakraj = 0
      let totalRakrajLike = 0
      let totalRakrajComment = 0
      let totalRakrajShare = 0
      let totalFad = 0
      let totalFadLike = 0
      let totalFadComment = 0
      let totalFadShare = 0
      let totalEvil = 0
      let totalEvilLike = 0
      let totalEvilComment = 0
      let totalEvilShare = 0
      let totalIRC = 0
      let totalDCM = 0
      let totalIRCLike = 0
      let totalDCMLike = 0
      let totalIRCComment = 0
      let totalDCMComment = 0
      let totalIRCShare = 0
      let totalDCMShare = 0

      const result = await FacebookPageDataModel.find({
        $and: [{ date: { $gt: frome } }, { date: { $lt: to } }],
      }).sort({
        date: -1,
      })

      total = result.length
      await Promise.all(
        result.map(async (element) => {
          switch (element.pageShortName) {
            case 'thaidee':
              totalThaidee += 1
              totalThaideeLike += element.like
              totalThaideeLike += element.like
              totalThaideeComment += element.comment
              break
            case 'rakraj':
              totalRakraj += 1
              totalRakrajLike += element.like
              totalRakrajComment += element.comment
              totalRakrajShare += element.share
              break
            case 'fad':
              totalFad += 1
              totalFadLike += element.like
              totalFadComment += element.comment
              totalFadShare += element.share
              break
            case 'evil':
              totalEvil += 1
              totalEvilLike += element.like
              totalEvilComment += element.comment
              totalEvilShare += element.share
              break
            default:
              break
          }

          totalIRC = totalThaidee + totalRakraj
          totalIRCLike = totalThaideeLike + totalRakrajLike
          totalIRCShare = totalThaideeShare + totalRakrajShare
          totalDCM = totalFad + totalEvil
          totalDCMLike = totalFadLike + totalEvilLike
          totalDCMShare = totalFadShare + totalEvilShare
          totalIRCComment = totalThaideeComment + totalRakrajComment
          totalDCMComment = totalFadComment + totalEvilComment
        }),
      )

      const returnResult = {
        total,
        totalThaidee,
        totalThaideeLike,
        totalThaideeShare,
        totalRakraj,
        totalRakrajLike,
        totalRakrajShare,
        totalFad,
        totalFadLike,
        totalFadShare,
        totalEvil,
        totalEvilLike,
        totalEvilShare,
        totalIRC,
        totalDCM,
        totalIRCLike,
        totalDCMLike,
        totalIRCShare,
        totalDCMShare,
        totalIRCComment,
        totalDCMComment,
      }

      console.log('returnResult', returnResult)

      return returnResult
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
}

module.exports = FacebookPageDataController
