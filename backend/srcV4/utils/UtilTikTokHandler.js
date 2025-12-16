const fs = require('fs')
const mkdirp = require('mkdirp')
const axios = require('axios')
const UtilHandler = require('@utils/UtilHandler')

const utilHandler = new UtilHandler()
const textsToRemove = [
  '#dogsoftiktok#cut',
  '#dogsoftiktok',
  '#tiktok',
  '#Olivia',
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
  // 'วาร์ป',
  // 'ลิ้งค์',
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
  'ตอบกลับ',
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

// Download file function
const downloadFile = async (url, outputPath, ttChainToken) => {
  const response = await axios({
    url,
    method: 'GET',
    responseType: 'stream',
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      Accept: '*/*',
      'Accept-Language': 'en-US,en;q=0.9',
      Referer: 'https://www.tiktok.com/',
      Cookie: `tt_chain_token=${ttChainToken};`,
    },
  })
  const writer = fs.createWriteStream(`${outputPath}/video.mp4`)
  response.data.pipe(writer)
  return new Promise((resolve, reject) => {
    writer.on('finish', resolve(`${outputPath}/video.mp4`))
    writer.on('error', reject)
  })
}
class UtilIGHandler {
  async loginTiktok(account, context) {
    return new Promise(async (resolve, reject) => {
      try {
        await context.addCookies([
          {
            name: 'sessionid',
            value: account.facebookId,
            path: '/',
            domain: '.tiktok.com',
          },
          {
            name: 'tt_chain_token',
            value: account.facebookXs,
            path: '/',
            domain: '.tiktok.com',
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
            .filter(
              (href) =>
                href && (href.includes('/video/') || href.includes('/photo/')),
            )
        })

        resolve(links)
      } catch (error) {
        resolve()
      }
    })
  }
  async scraperLinkTikTok(page, link, amount) {
    try {
      return new Promise(async (resolve, reject) => {
        let linkMerge = []
        await page.goto(link)
        await page.waitForLoadState('load')
        await page.waitForTimeout(10000)
        let index = 1
        let previouLength = 0

        let equalCount = 0
        let continueLoop = true
        try {
          while (continueLoop) {
            await page.waitForTimeout(8000)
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
          await page.waitForTimeout(100000)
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
  async getReelInfoTikTok(page) {
    return new Promise(async (resolve, reject) => {
      try {
        let displayName = ''
        let message = ''
        let like = 0
        let likeLocate = ''
        let firstCommentMsg = ''
        const seeMorePath = await utilHandler.getXPathValid(page, [
          "//div[@role = 'button' and  (text()='เพิ่มเติม' or text()='more')]",
          "//button[(text()='เพิ่มเติม' or text()='more')]",
        ])
        console.log('seeMorePath :>> ', seeMorePath)
        const seeOrgPath = await utilHandler.getXPathValid(page, [
          "//p[text()='ดู' or text()='See original']",
        ])
        if (seeMorePath) await page.click(seeMorePath)
        if (seeOrgPath) await page.click(seeOrgPath)
        const displayNamePath = await utilHandler.getXPathValid(page, [
          '//html/body/div[1]/div[2]/div[2]/div/div[2]/div[1]/div[1]/div[2]/div[1]/div/a[2]/span[2]/span[1]',
          '//html/body/div[1]/div[2]/div[2]/div/div[2]/div[1]/div/article/div/section[1]/div/div[4]/div[3]/div[1]/div[1]/div/a/h3',
          '//html/body/div[1]/div[2]/div[2]/div/div[2]/div[1]/div/article/div/section[1]/div/div[4]/div[3]/div/a/h3',
          '//html/body/div[1]/div[2]/div[2]/div/div[2]/div[1]/div/article/div/section[1]/div/div[3]/div[2]/div[1]/div[3]/a/div/p',
          '//html/body/div[1]/div[2]/div[2]/div/div[2]/div[1]/div[1]/div[2]/div[1]/div/a[2]/span[1]',
        ])
        if (!displayNamePath) reject('displayNamePath not found')
        const dpName = await page.$(displayNamePath)
        displayName = await dpName.innerText()

        const msgPath = await utilHandler.getXPathValid(page, [
          '//html/body/div[1]/div[2]/div[2]/div/div[2]/div[1]/div/article/div/section[1]/div/div[4]/div[3]/div[1]/div[2]/div/div/div',
          '//html/body/div[1]/div[2]/div[2]/div/div[2]/div[1]/div/article/div/section[1]/div/div[4]/div[4]/div/div/div',
          '//html/body/div[1]/div[2]/div[2]/div/div[2]/div[1]/div/article/div/section[1]/div/div[3]/div[2]/div[1]/div[4]/div/div/div[2]',
          '//html/body/div[1]/div[2]/div[2]/div/div[2]/div[1]/div/article/div/section[1]/div/div[3]/div[2]/div[1]/div[4]',
          '//html/body/div[1]/div[2]/div[2]/div/div[2]/div[1]/div[1]/div[2]/div[2]/div[1]/div/div[2]',
          '//html/body/div[1]/div[2]/div[2]/div/div[2]/div[1]/div/article/div/section[1]/div/div[4]/div[4]',
        ])
        console.log('msgPath :>> ', msgPath)
        const likePath = await utilHandler.getXPathValid(page, [
          '//html/body/div[1]/div[2]/div[2]/div/div[2]/div[1]/div[1]/div[1]/div[5]/div[2]/button[1]/strong',
          '//html/body/div[1]/div[2]/div[2]/div/div[2]/div[1]/div[1]/div[1]/div[5]/div[2]/button[1]/strong',
        ])
        if (msgPath) {
          message = await getPostMessage(page, msgPath)
        }
        if (likePath) {
          likeLocate = await page.$(likePath)
          const likeText = await likeLocate.textContent()
          console.log('likeText :>> ', likeText)
          // await page.waitForTimeout(500000)
          const likeNumber = parseInt((likeText || 0).replace(/,/g, ''), 10)
          console.log('likeNumber :>> ', likeNumber)
          // await page.waitForTimeout(500000)
          like = likeNumber
        }
        resolve({ displayName, message, like, firstCommentMsg })
      } catch (error) {
        console.error('Error in getInfoByLink:', error)
        reject(error)
      }
    })
  }
  async dowloadCloneContentReelTikTok(page, pageDetail, sources) {
    let data = {}
    const files = []
    const dirDate = getDirDirDate()
    // const dir = await mkDir(`public/reel/${pageDetail.type}/${dirDate}`)
    const dir = await mkDir(
      `public/${content.platform}/${content.pageShortName}`,
    )
    return new Promise(async (resolve, reject) => {
      try {
        console.log('=== Download Reel TikTok ===')
        data.dir = dir
        await page.waitForTimeout(5000)
        const file = await downloadFile(sources[2], dir)
        await page.waitForTimeout(5000)
        console.log('file :>> ', file)
        files.push(file)
        data.files = files
        data.linkFiles = sources
        data.quality = ''

        resolve(data)
      } catch (error) {
        console.log('error :>> ', error)
        reject(dir)
      }
    })
  }
  async dowloadCloneContentReelTikTokNew(
    page,
    content,
    index,
    pageDetail,
    vid,
  ) {
    let data = {}
    const files = []
    const linkFiles = []
    let linkCount = 0
    const dirDate = getDirDirDate()
    // const dir = await mkDir(`public/reel/${pageDetail.type}/${dirDate}`)
    const dir = await mkDir(
      `public/${content.platform}/${content.pageShortName}`,
    )
    return new Promise(async (resolve, reject) => {
      try {
        const cookies = await page.context().cookies()
        const ttChainTokenObj = cookies?.find((e) => e.name == 'tt_chain_token')
        const ttChainToken = ttChainTokenObj.value
        console.log('=== Download Reel TikTok ===')
        // if (index == 0) {
        //   await page.waitForTimeout(5000)
        //   await page.reload()
        // }
        // await page.waitForTimeout(3000)
        page.on('response', async (response) => {
          const url = response.url()
          if (url.includes('mp4') && url.includes('tt_chain_token')) {
            linkCount++
            console.log('url :>> ', url)
            linkFiles.push(url)
            if (linkFiles.length > 0 && linkCount == 1) {
              const file = await downloadFile(linkFiles[0], dir, ttChainToken)
              files.push(file)
              data.files = files
              data.linkFiles = linkFiles
              await page.waitForTimeout(3000)
              resolve(data)
            }
          }
        })
      } catch (error) {
        console.log('error :>> ')
        if (dir) {
          var rimraf = require('rimraf')
          rimraf.sync(content.dir)
        }
        reject(dir)
      }
    })
  }
}
module.exports = UtilIGHandler
