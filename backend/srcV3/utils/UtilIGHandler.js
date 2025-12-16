const fs = require('fs')
const axios = require('axios')
const child_process = require('child_process')
const UtilHandler = require('@utils/UtilHandler')

const utilHandler = new UtilHandler()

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

const getUrlParam = (url, param) => {
  const urlObj = new URL(url)
  return urlObj.searchParams.get(param)
}

const getQuality = (vencodeTag) => {
  console.log('getQuality vencodeTag :>> ', vencodeTag)
  if (vencodeTag.includes('1080p') || vencodeTag.includes('1080')) {
    return '1080'
  } else if (
    vencodeTag.includes('720p') ||
    vencodeTag.includes('720') ||
    vencodeTag.includes('q70')
  ) {
    return '720'
  } else if (vencodeTag.includes('q90')) {
    return '900'
  } else if (vencodeTag.includes('q80')) {
    return '800'
  } else if (vencodeTag.includes('q60')) {
    return '600'
  } else if (vencodeTag.includes('q50')) {
    return '500'
  } else if (vencodeTag.includes('q40')) {
    return '400'
  } else if (vencodeTag.includes('360.sve_sd')) {
    return '360'
  } else {
    return ''
  }
}

const decodeEfg = (base64String) => {
  try {
    if (typeof base64String !== 'string') {
      throw new Error('Input must be a string')
    }
    const cleanedString = base64String.endsWith('%3D%3D')
      ? base64String.slice(0, -6)
      : base64String
    const decoded = Buffer.from(cleanedString, 'base64').toString('utf8')
    return JSON.parse(decoded)
  } catch (error) {
    console.error('Error decoding efg:', error.message)
    return null
  }
}

// Download file function
const downloadFile = async (url, outputPath) => {
  const response = await axios({ url, method: 'GET', responseType: 'stream' })
  const writer = fs.createWriteStream(outputPath)
  response.data.pipe(writer)
  return new Promise((resolve, reject) => {
    writer.on('finish', resolve)
    writer.on('error', reject)
  })
}

// Merge video & audio using FFmpeg
const mergeVideoAndAudio = async (videoPath, audioPath, outputPath) => {
  return new Promise((resolve, reject) => {
    const ffmpegCmd = `ffmpeg -i "${videoPath}" -i "${audioPath}" -c:v copy -c:a aac -strict experimental "${outputPath}"`
    // const ffmpegCmd = `ffmpeg -i ${videoPath} -i ${audioPath} -c:v copy -c:a aac -shortest ${outputPath}`
    // const ffmpegCmd = `ffmpeg -i ${videoPath} -i ${audioPath} -c:v copy -c:a aac_at -shortest ${outputPath}`
    child_process.exec(ffmpegCmd, (error) => {
      if (error) reject(error)
      else resolve()
    })
  })
}

const deleteTempFile = (filePath) => {
  fs.unlink(filePath, (err) => {
    if (err) {
      console.error(`Failed to delete file ${filePath}: ${err}`)
    } else {
      console.log(`Deleted temporary file: ${filePath}`)
    }
  })
}

class UtilIGHandler {
  // Function to log in to Instagram
  async loginIg(account, context) {
    return new Promise(async (resolve, reject) => {
      try {
        await context.addCookies([
          {
            name: 'sessionid',
            value: account.facebookXs,
            path: '/',
            domain: '.instagram.com',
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
  async getLinkIG(page) {
    console.log('getLinkIG :>> ')
    return new Promise(async (resolve, reject) => {
      try {
        const links = await page.evaluate(() => {
          return Array.from(document.querySelectorAll('div a'))
            .map((a) => a.href)
            .filter(
              (href) =>
                href && (href.includes('/reel/') || href.includes('/p/')),
            )
        })

        resolve(links)
      } catch (error) {
        resolve()
      }
    })
  }
  async scraperLinkIG(page, link, amount) {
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
            const links = await this.getLinkIG(page)
            linkMerge = [...new Set([...linkMerge, ...links].flat())]
            console.log('linkMerge :>> ', linkMerge)
            index++
            if (previouLength == linkMerge.length) equalCount++
            if (linkMerge.length >= amount || index == 50 || equalCount === 3)
              continueLoop = false
            previouLength = linkMerge.length
            console.log('previouLength :>> ', previouLength)
          }
          await page.waitForTimeout(20000)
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
  async getReelInfoIG(page) {
    return new Promise(async (resolve, reject) => {
      try {
        let displayName = ''
        let message = ''
        let like = 0
        let likeLocate = ''
        let firstCommentMsg = ''
        const displayNamePath = await utilHandler.getXPathValid(page, [
          '//html/body/div[1]/div/div/div[2]/div/div/div[1]/div[1]/div[1]/section/main/div[2]/div[1]/article/div/div[2]/div/div[1]/div/header/div[2]/div[1]/div/div/span/div/div[1]/span/span/div/div/a/div',
          '//html/body/div[1]/div/div/div[2]/div/div/div[1]/div[1]/div[1]/section/main/div/div[1]/div/div[2]/div/div[1]/div/div[2]/div/div[1]/div[1]/div/span/span/span/div/a/div/div/span',
          '//html/body/div[1]/div/div/div[2]/div/div/div[1]/div[1]/div[1]/section/main/div/div[1]/div/div[2]/div/div[1]/div/div[2]/div/div[1]/div/span/div[1]/span/div/a/div/div/span',
          '//html/body/div[1]/div/div/div[2]/div/div/div[1]/div[1]/div[1]/section/main/div[2]/div[1]/article/div/div[2]/div/div[1]/div/header/div[2]/div[1]/div[1]/div/div/span/span/span/div/div/a/div',
        ])
        if (displayNamePath) {
          const dpName = await page.$(displayNamePath)
          displayName = await dpName.innerText()
        } else {
          reject('displayNamePath')
        }
        const msgPath = await utilHandler.getXPathValid(page, [
          '//html/body/div[2]/div/div/div[2]/div/div/div[1]/div[1]/div[1]/section/main/div[2]/div[1]/article/div/div[2]/div/div[2]/div[1]/ul/div[1]/li/div/div/div[2]/div[1]/h1',
          '//html/body/div[2]/div/div/div[2]/div/div/div[1]/div[1]/div[1]/section/main/div/div[1]/div/div[2]/div/div[2]/div/div[1]/div/div[2]/div/span/div/span',
          '//html/body/div[6]/div[1]/div/div[3]/div/div/div/div/div[2]/div/article/div/div[2]/div/div/div[2]/div[1]/ul/div[1]/li/div/div/div[2]/div[1]/h1',
          '//html/body/div[1]/div/div/div[2]/div/div/div[1]/div[1]/div[1]/section/main/div[2]/div[1]/article/div/div[2]/div/div[2]/div[1]/ul/div[1]/li/div/div/div[2]/div[1]/h1',
          '//html/body/div[1]/div/div/div[2]/div/div/div[1]/div[1]/div[1]/section/main/div/div[1]/div/div[2]/div/div[2]/div/div[1]/div/div[2]/div/span/div/span',
        ])
        const likePath = await utilHandler.getXPathValid(page, [
          '//html/body/div[2]/div/div/div[2]/div/div/div[1]/div[1]/div[1]/section/main/div[2]/div[1]/article/div/div[2]/div/div[2]/section[2]/div/div/span/a/span/span',
          '//html/body/div[1]/div/div/div[2]/div/div/div[1]/div[1]/div[1]/section/main/div[2]/div[1]/article/div/div[2]/div/div[2]/section[2]/div/div/span/a/span/span',
          '//html/body/div[1]/div/div/div[2]/div/div/div[1]/div[1]/div[1]/section/main/div/div[1]/div/div[2]/div/div[3]/section[2]/div/div/span/a/span/span',
        ])
        const firstCommentPath = await utilHandler.getXPathValid(page, [
          '//html/body/div[1]/div/div/div[2]/div/div/div[1]/div[1]/div[1]/section/main/div/div[1]/div/div[2]/div/div[2]/div/div/div[1]/div/div/div[2]/div[1]/div[1]/div/div[2]/span',
          '//html/body/div[2]/div/div/div[2]/div/div/div[1]/div[1]/div[1]/section/main/div[2]/div[1]/article/div/div[2]/div/div[2]/div[1]/ul/div[2]/div/div/div[1]/ul/div/li/div/div/div[2]/div[1]/span',
          '//html/body/div[2]/div/div/div[2]/div/div/div[1]/div[1]/div[1]/section/main/div[2]/div[1]/article/div/div[2]/div/div[2]/div[1]/ul/div[3]/div/div/div[1]/ul/div/li/div/div/div[2]/div[1]/span',
          '//html/body/div[1]/div/div/div[2]/div/div/div[1]/div[1]/div[1]/section/main/div[2]/div[1]/article/div/div[2]/div/div[2]/div[1]/ul/div[3]/div/div/div[1]/ul/div/li/div/div/div[2]/div[1]',
          '//html/body/div[1]/div/div/div[2]/div/div/div[1]/div[1]/div[1]/section/main/div[2]/div[1]/article/div/div[2]/div/div[2]/div[1]/ul/div[2]/div/div/div[1]/ul/div/li/div/div/div[2]/div[1]',
          '//html/body/div[1]/div/div/div[2]/div/div/div[1]/div[1]/div[1]/section/main/div/div[1]/div/div[2]/div/div[2]/div/div[2]/div[1]/div[1]/div/div[2]/div[1]/div[1]/div/div[2]/span',
        ])
        if (msgPath) {
          message = await getPostMessageIG(page, msgPath)
        }
        if (likePath) {
          likeLocate = await page.$(likePath)
          const likeText = await likeLocate.textContent()
          const likeNumber = parseInt((likeText || 0).replace(/,/g, ''), 10)
          like = likeNumber
        }
        if (firstCommentPath) {
          // const firstCommentMsgLocate = await page.$(firstComment)
          // firstCommentMsg = await firstCommentMsgLocate.textContent()
          firstCommentMsg = await getPostMessageIG(page, firstCommentPath)
        }

        resolve({ displayName, message, like, firstCommentMsg })
      } catch (error) {
        console.error('Error in getInfoByLink:', error)
        reject(error)
      }
    })
  }
  async downloadReel(page, postUrl, dir, platform) {
    return new Promise(async (resolve, reject) => {
      // console.log('postUrl :>> ', postUrl)
      const videoId = postUrl.match(/\/reel\/(\d+)/)
      // console.log('videoId[1] :>> ', videoId[1])
      let coverUrl = ''
      const videoUrls = []
      const audioUrls = []
      let quality = ''
      try {
        // Capture video & audio URLs
        page.on('response', async (response) => {
          const url = response.url()
          if (url.includes('jpg') && url.includes('efg=')) {
            coverUrl = url
          }
          if (url.includes('.mp4') && url.includes('efg=')) {
            const efg = getUrlParam(url, 'efg')
            const decodedEfg = decodeEfg(efg)
            const bytestart = parseInt(getUrlParam(url, 'bytestart') || 0)
            // console.log('bytestart :>> ', bytestart)
            // console.log('decodedEfg :>> ', decodedEfg)
            const duration_s = decodedEfg.duration_s
            const vencodeTag = decodedEfg.vencode_tag
            const video_id = decodedEfg.video_id
            // console.log(
            //   'videoId[1] || video_id :>> ',
            //   `${videoId[1]} || ${video_id}`,
            // )
            if (
              (platform === 'facebook',
              vencodeTag && video_id && videoId[1] == video_id)
            ) {
              if (
                vencodeTag.includes('1080p') ||
                vencodeTag.includes('1080') ||
                vencodeTag.includes('720p') ||
                vencodeTag.includes('720') ||
                vencodeTag.includes('q90') ||
                vencodeTag.includes('q80') ||
                vencodeTag.includes('q70') ||
                vencodeTag.includes('q60') ||
                vencodeTag.includes('q50') ||
                vencodeTag.includes('q40') ||
                vencodeTag.includes('q20') ||
                vencodeTag.includes('360.sve_sd') ||
                vencodeTag.includes('baseline_1_v1')
              ) {
                quality = getQuality(vencodeTag)
                videoUrls.push({ url, quality, bytestart, decodedEfg })
              } else if (vencodeTag.includes('audio')) {
                // } else if (vencodeTag.includes('audio') && videoId[1] == video_id) {
                audioUrls.push({ url, bytestart, decodedEfg })
              }
            }
            if (platform === 'ig' && vencodeTag) {
              if (
                vencodeTag.includes('1080p') ||
                vencodeTag.includes('1080') ||
                vencodeTag.includes('720p') ||
                vencodeTag.includes('720') ||
                vencodeTag.includes('q90') ||
                vencodeTag.includes('q80') ||
                vencodeTag.includes('q70') ||
                vencodeTag.includes('q60') ||
                vencodeTag.includes('q50') ||
                vencodeTag.includes('q40') ||
                vencodeTag.includes('q20') ||
                vencodeTag.includes('360.sve_sd') ||
                vencodeTag.includes('baseline_1_v1')
              ) {
                quality = getQuality(vencodeTag)
                videoUrls.push({ url, quality, bytestart, decodedEfg })
              } else if (vencodeTag.includes('audio')) {
                // } else if (vencodeTag.includes('audio') && videoId[1] == video_id) {
                audioUrls.push({ url, bytestart, decodedEfg })
              }
            }
          }
        })

        // await page.goto(postUrl, { waitUntil: 'domcontentloaded' })
        await page.goto(postUrl)
        await page.waitForTimeout(20000)
        console.log('videoUrls :>> ', videoUrls)
        console.log('audioUrls :>> ', audioUrls)
        // Sort by bytestart
        videoUrls.sort((a, b) => a.bytestart - b.bytestart)
        audioUrls.sort((a, b) => a.bytestart - b.bytestart)

        if (!videoUrls.length) {
          console.log('No video or audio found.')
          // await browser.close()
          reject()
        } else {
          // console.log('coverUrl :>> ', coverUrl)
          // console.log('videoUrls :>> ', videoUrls)
          const videoUrl = videoUrls?.pop()?.url
          const audioUrl = audioUrls?.pop()?.url
          console.log('videoUrl :>> ', videoUrls?.pop())
          console.log('audioUrl :>> ', audioUrls?.pop())

          // console.log('Downloading cover...')
          // await downloadFile(`${coverUrl}`, `${dir}/cover.jpg`)
          if (audioUrls.length) {
            console.log('Downloading video...')
            await downloadFile(`${videoUrl}%20`, `${dir}/video.mp4`)
            console.log('Downloading audio...')
            await downloadFile(`${audioUrl}%20`, `${dir}/audio.mp4`)
            console.log('Merging video and audio...')
            await mergeVideoAndAudio(
              `${dir}/video.mp4`,
              `${dir}/audio.mp4`,
              `${dir}/output.mp4`,
            )
            deleteTempFile(`${dir}/video.mp4`)
            deleteTempFile(`${dir}/audio.mp4`)
            resolve({
              file: `${dir}/output.mp4`,
              quality,
            })
          } else {
            console.log('Downloading direct video...')
            console.log('audioUrls.length :>> ', audioUrls.length)
            await downloadFile(videoUrl, 'video.mp4')
            resolve({
              file: `${dir}/output.mp4`,
              quality,
            })
          }
        }
      } catch (error) {
        console.log('error :>> ', error)
        if (dir) {
          var rimraf = require('rimraf')
          rimraf.sync(dir)
        }
        console.log('error :>> ', error)
        reject(error)
      }
    })
  }
}
module.exports = UtilIGHandler
