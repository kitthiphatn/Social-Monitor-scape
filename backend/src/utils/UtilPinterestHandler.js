const fs = require('fs')
const mkdirp = require('mkdirp')
const axios = require('axios')
const UtilHandler = require('@utils/UtilHandler')
const CloneContentDataModel = require('@models/cloneContentData')
const FacebookPageCloneTargetModel = require('@models/facebookPageCloneTarget')

const utilHandler = new UtilHandler()
const textsToRemove = ['#dogsoftiktok#cut', '#dogsoftiktok']
const beginTexts = ['ตอบกลับ']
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
const getDirDirDate = () => {
  const date = new Date()
  const year = date.toLocaleString('default', { year: 'numeric' })
  const month = date.toLocaleString('default', { month: '2-digit' })
  const day = date.toLocaleString('default', { day: '2-digit' })
  const formattedDate = year + '/' + month + '/' + day
  console.log(formattedDate)
  return formattedDate
}
const getPostMessage = (page, xpathExpression) => {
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

const mkDir = (dir) => {
  return new Promise(async (resolve, reject) => {
    try {
      const timeSt = Date.now()
      // const isDirExist = fs.existsSync(`${dir}/${timeSt}`)
      const isDirExist = fs.existsSync(`${dir}`)
      if (!isDirExist) {
        // await mkdirp.sync(`${dir}/${timeSt}`)
        await mkdirp.sync(`${dir}`)
      }
      // resolve(`${dir}/${timeSt}`)
      resolve(`${dir}`)
    } catch (error) {
      console.log('error', error)
      reject(error)
    }
  })
}

const getPostInfo = (page) => {
  return new Promise(async (resolve, reject) => {
    try {
      let displayName = ''
      let msgTitle = ''
      let msg = ''
      let like = 0
      let likeLocate = ''
      let firstCommentMsg = ''
      let displayNameLocate = ''
      let msgTitleLocate = ''
      let firstCommentLocate = ''
      const displayNamePath = await utilHandler.getXPathValid(page, [
        '//html/body/div[1]/div[1]/div/div[3]/div/div/div/div/div/div/div/div[2]/div/div/div[2]/div/div/div[2]/div/div/div/div/div[1]/div/div/div/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div/div/div[1]/div/div[1]/div[1]/div[2]/div/div/div/div/div/div/div/div[2]/div/a/div/div/div',
        '//html/body/div[1]/div[1]/div/div[3]/div/div/div/div/div/div/div/div[2]/div/div/div[2]/div/div/div[2]/div/div/div/div/div[1]/div/div/div/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div/div/div[1]/div/div[1]/div[1]/div[3]/div/div/div/div/div/div/div/div[2]/div/a/div/div/div',
        '//html/body/div[1]/div[1]/div/div[3]/div/div/div/div/div/div/div/div[2]/div/div/div/div/div/div[2]/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div/div/div[1]/div/div[1]/div[1]/div[2]/div/div/div/div/div/div/div/div[2]/div/a/div/div/div',
        '//html/body/div[1]/div[1]/div/div[3]/div/div/div/div/div/div/div/div[2]/div/div/div[2]/div/div/div[2]/div/div/div/div/div[1]/div/div/div/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div/div/div[1]/div/div[1]/div[1]/div[2]/div/div/div/div/div/div/div/div[2]/div/a/h2/div/div',
      ])
      const msgTitlePath = await utilHandler.getXPathValid(page, [
        '//html/body/div[1]/div[1]/div/div[3]/div/div/div/div/div/div/div/div[2]/div/div/div[2]/div/div/div[2]/div/div/div/div/div[1]/div/div/div/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div/div/div[1]/div/div[1]/div[1]/div[1]/div/div/div/div/div/div/h1',
        '//html/body/div[1]/div[1]/div/div[3]/div/div/div/div/div/div/div/div[2]/div/div/div[2]/div/div/div[2]/div/div/div/div/div[1]/div/div/div/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div/div/div[1]/div/div[1]/div[1]/div[1]/div/div/div/div/div/div/a/h1',
        '//html/body/div[1]/div[1]/div/div[3]/div/div/div/div/div/div/div/div[2]/div/div/div[2]/div/div/div[2]/div/div/div/div/div[1]/div/div/div/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div/div/div[1]/div/div[1]/div[1]/div[1]/div/div/div/div/div/div/h1',
      ])
      const msgPath = await utilHandler.getXPathValid(page, [
        '//html/body/div[1]/div[1]/div/div[3]/div/div/div/div/div/div/div/div[2]/div/div/div[2]/div/div/div[2]/div/div/div/div/div[1]/div/div/div/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div/div/div[1]/div/div[1]/div[1]/div[1]/div/div/div/span/span/div/div/div/div/span',
        '//html/body/div[1]/div[1]/div/div[3]/div/div/div/div/div/div/div/div[2]/div/div/div[2]/div/div/div[2]/div/div/div/div/div[1]/div/div/div/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div/div/div[1]/div/div[1]/div[1]/div[2]/div/div/div/span/span/div/div/div/div/span',
        '//html/body/div[1]/div[1]/div/div[3]/div/div/div/div/div/div/div/div[2]/div/div/div/div/div/div[2]/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div/div/div[1]/div/div[1]/div[1]/div[1]/div/div/div/span/span/div/div/div/div/span',
      ])
      const likePath = await utilHandler.getXPathValid(page, [
        '//html/body/div[1]/div[1]/div/div[3]/div/div/div/div/div/div/div/div[2]/div/div/div[2]/div/div/div[2]/div/div/div/div/div[1]/div/div/div/div/div/div[2]/div/div/div/div/div/div/div/div[1]/div[1]/div/div/div/div[1]/div/div[1]/div/div[2]/div/div/div/div',
        '//html/body/div[1]/div[1]/div/div[3]/div/div/div/div/div/div/div/div[2]/div/div/div/div/div/div[2]/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div/div/div/div/div/div[1]/div[1]/div/div/div/div[1]/div/div[1]/div/div[2]/div/div/div/div',
      ])
      const firstComment = await utilHandler.getXPathValid(page, [
        '//html/body/div[1]/div[1]/div/div[3]/div/div/div/div/div/div/div/div[2]/div/div/div[2]/div/div/div[2]/div/div/div/div/div[1]/div/div/div/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div/div/div[1]/div/div[2]/div[2]/div/div/div/div/div/div[2]/div/div[2]/div/div/div/div/div/span/span[3]/div',
      ])

      if (likePath) {
        likeLocate = await page.$(likePath)
        const likeText = await likeLocate.textContent()
        const likeNumber = await utilHandler.textToNumber(likeText || 0)
        like = likeNumber
      }
      if (msgPath || displayNamePath) {
        const msgSeeMore = await utilHandler.getXPathValid(page, [
          '//html/body/div[1]/div[1]/div/div[3]/div/div/div/div/div/div/div/div[2]/div/div/div[2]/div/div/div[2]/div/div/div/div/div[1]/div/div/div/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div/div/div[1]/div/div[1]/div[1]/div[2]/div/div/div/span/span/div/div/div/div/div/div/div[2]',
          '//html/body/div[1]/div[1]/div/div[3]/div/div/div/div/div/div/div/div[2]/div/div/div/div/div/div[2]/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div/div/div/div/div/div[2]/div/div/div[1]/div/div[1]/div[1]/div[1]/div/div/div/span/span/div/div/div/div/div/div/div[2]',
        ])
        if (msgSeeMore) await page.click(msgSeeMore)
        if (msgPath) msg = await getPostMessage(page, msgPath)
        if (displayNamePath) displayNameLocate = await page.$(displayNamePath)
        if (msgTitlePath) msgTitleLocate = await page.$(msgTitlePath)
        if (firstComment) firstCommentLocate = await page.$(firstComment)
        if (displayNameLocate)
          displayName = await displayNameLocate.textContent()
        if (msgTitleLocate) msgTitle = await msgTitleLocate.textContent()
        if (firstCommentLocate)
          firstCommentMsg = await firstCommentLocate.textContent()
      }

      resolve({ displayName, msgTitle, msg, like, firstCommentMsg })
    } catch (error) {
      console.error('Error in getInfoByLink:', error)
      reject(error)
    }
  })
}
// Download file function
const downloadFile = async (url, outputPath) => {
  const timeSt = Date.now()
  const response = await axios({
    url,
    method: 'GET',
    responseType: 'stream',
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      Accept: '*/*',
      'Accept-Language': 'en-US,en;q=0.9',
    },
  })
  console.log('outputPath :>> ', outputPath)
  const writer = fs.createWriteStream(`${outputPath}/${timeSt}.png`)
  response.data.pipe(writer)
  return new Promise((resolve, reject) => {
    writer.on('finish', resolve(`${outputPath}/${timeSt}.png`))
    writer.on('error', reject)
  })
}
class UtilPinterestHandler {
  async loginPinterest(account, context) {
    return new Promise(async (resolve, reject) => {
      try {
        await context.addCookies([
          {
            name: '_pinterest_sess',
            value: account.facebookXs,
            path: '/',
            domain: '.pinterest.com',
          },
        ])
        const page = await context.newPage()
        resolve(page)
      } catch (error) {
        console.log('Login error:', error)
        reject(null)
      }
    })
  }
  async getLinkTikTok(page) {
    console.log('getLinkTikTok :>> ')
    return new Promise(async (resolve) => {
      try {
        const links = await page.evaluate(() => {
          return Array.from(document.querySelectorAll('div a'))
            .map((a) => a.href)
            .filter((href) => href && href.includes('/pin/'))
        })

        resolve(links)
      } catch (error) {
        resolve()
      }
    })
  }
  async scraperLink(page, link, amount) {
    try {
      return new Promise(async (resolve, reject) => {
        let linkMerge = []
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
              window.scrollBy(0, 1000)
            })
            const links = await this.getLinkTikTok(page)
            linkMerge = [...new Set([...linkMerge, ...links].flat())]
            console.log('linkMerge :>> ', linkMerge)
            index++
            if (previouLength == linkMerge.length) equalCount++
            if (linkMerge.length >= amount || index == 50 || equalCount === 3)
              continueLoop = false
            previouLength = linkMerge.length
            console.log('previouLength :>> ', previouLength)
          }
          await page.waitForTimeout(10000)
        } catch (error) {
          console.log('error :>> ', error)
          reject()
        } finally {
          resolve(linkMerge)
        }
      })
    } catch (error) {
      console.log('object :>> ', error)
      return null
    }
  }
  async getLinkTikTokFromPage(page) {
    return new Promise(async (resolve) => {
      try {
        const sources = await page.$$eval('video source', (sources) =>
          sources.map((source) => source.getAttribute('src')),
        )

        resolve(sources)
      } catch (error) {
        resolve()
      }
    })
  }
  dowloadCloneContentMain(page, content) {
    return new Promise(async (resolve) => {
      const pageDetail = await FacebookPageCloneTargetModel.findOne({
        shortName: content.pageShortName,
      })
      try {
        const contentType = content.contentType
        if (contentType === 'video') {
          await page.goto(content.link, { waitUntil: 'domcontentloaded' })
        } else {
          await page.goto(content.link, { waitUntil: 'domcontentloaded' })
          await page.waitForTimeout(5000)
          const postInfo = await getPostInfo(page)
          console.log('postInfo :>> ', postInfo)
          const mediaViewerBtn = await utilHandler.getXPathValid(page, [
            '//html/body/div[1]/div[1]/div/div[3]/div/div/div/div/div/div/div/div[2]/div/div/div[2]/div/div/div[2]/div/div/div/div/div[1]/div/div/div/div/div/div[2]/div/div/div/div/div/div/div/div[1]/div[2]/div/div/div/div/div/div/div[2]/div[2]/div[2]/div/div/div/div/div',
            '//html/body/div[1]/div[1]/div/div[3]/div/div/div/div/div/div/div/div[2]/div/div/div[2]/div/div/div[2]/div/div/div/div/div[1]/div/div/div/div/div/div[2]/div/div/div/div/div/div/div/div[1]/div[2]/div/div/div/div/div/div/div[2]/div[2]/div[2]/div/div/div/div/div/div',
            '//html/body/div[1]/div[1]/div/div[3]/div/div/div/div/div/div/div/div[2]/div/div/div/div/div/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div/div/div/div/div/div[1]/div[2]/div/div/div/div/div/div/div[2]/div[1]/div[2]/div/div/div/div/div/div',
            '//html/body/div[1]/div[1]/div/div[3]/div/div/div/div/div/div/div/div[2]/div/div/div[2]/div/div/div[2]/div/div/div/div/div[1]/div/div/div/div/div/div[2]/div/div/div/div/div/div/div/div[1]/div[2]/div/div/div/div/div/div[1]/div[2]/div[2]/div/div/div/div/div/div',
            '//html/body/div[1]/div[1]/div/div[3]/div/div/div/div/div/div/div/div[2]/div/div/div[2]/div/div/div[2]/div/div/div/div/div[1]/div/div/div/div/div/div[2]/div/div/div/div/div/div/div/div[1]/div[2]/div/div/div/div/div/div[1]/div[2]/div[2]/div/div/div',
          ])
          if (mediaViewerBtn) {
            await page.hover(mediaViewerBtn)
            await page.waitForTimeout(1000)
            await page.click(mediaViewerBtn)
          }

          await page.waitForTimeout(5000)
          const contentSrc = await page.evaluate(() => {
            const contentElement = document.querySelector(
              "img[alt='Full view']",
              "//div[@role = 'button' and  (@aria-label='ดูขนาดใหญ่ขึ้น' or @aria-label='Full view')]",
            )
            console.log('contentElement :>> ', contentElement)
            return contentElement ? contentElement.src : null
          })
          console.log('contentSrc :>> ', contentSrc)
          if (!contentSrc) {
            console.log('Content URL not found.')
            throw contentSrc
          }

          console.log('contentSrc :>> ', contentSrc)
          const dir = await mkDir(
            `public/${content.platform}/${content.pageShortName}`,
          )
          const file = await downloadFile(contentSrc, dir)

          const result = await CloneContentDataModel.findOneAndUpdate(
            { link: content.link },
            {
              dir: dir,
              linkFiles: [file],
              files: [file],
              quality: '',
              displayName: postInfo.displayName,
              msg: postInfo.msg,
              like: postInfo.like,
              firstCommentMsg: postInfo.firstCommentMsg,
              msgTitle: postInfo.msgTitle,
              finished: true,
              contentType: 'img',
            },
            {
              returnOriginal: false,
            },
          )
          console.log('result :>> ', result)
          resolve(result)
        }
      } catch (error) {
        const result = await CloneContentDataModel.findOneAndUpdate(
          { link: content.link },
          {
            finished: false,
            isError: true,
          },
          {
            returnOriginal: false,
          },
        )
        console.log('result :>> ', result)
        resolve(result)
      }
    })
  }
}
module.exports = UtilPinterestHandler
