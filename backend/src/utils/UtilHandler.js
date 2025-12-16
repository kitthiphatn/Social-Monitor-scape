const multer = require('multer')
const fs = require('fs')
const { exec } = require('child_process')
const dns = require('dns')

const mkdirp = require('mkdirp')
const path = require('path')
const CloneContentDataModel = require('@models/cloneContentData')
const loginPage = 'https://web.facebook.com/'

class UtilHandler {
  async getDirDirDate() {
    const date = new Date()
    const year = date.toLocaleString('default', { year: 'numeric' })
    const month = date.toLocaleString('default', { month: '2-digit' })
    const day = date.toLocaleString('default', { day: '2-digit' })
    const formattedDate = year + '/' + month + '/' + day
    console.log(formattedDate)
    return formattedDate
  }
  async mkDir(dir) {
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
  async getValidDate(input) {
    // helper: format date as DD/MM/YYYY
    function formatDate(date) {
      const day = String(date.getDate()).padStart(2, '0')
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const year = date.getFullYear()
      return `${day}/${month}/${year}`
    }

    // parse input (DD/MM/YYYY)
    const [day, month, year] = input.split('/').map(Number)
    const inputDate = new Date(year, month - 1, day)
    inputDate.setHours(0, 0, 0, 0)

    // today
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    // pick base date
    let baseDate = inputDate < today ? today : inputDate

    // add 1 day
    baseDate.setDate(baseDate.getDate() + 1)

    return formatDate(baseDate)
  }
  async getRandomHour(h) {
    const hours = [7, 8, 9, 14, 15, 17, 18, 19, 20]
    const randomHours = hours[Math.floor(Math.random() * hours.length)]
    return `${randomHours}`
  }
  async getRandomMinutes() {
    const randomNum = Math.floor(Math.random() * 60)
    return String(randomNum).padStart(2, '0')
  }
  async checkInternet() {
    return new Promise((resolve) => {
      dns.lookup('google.com', (err) => {
        resolve(!err)
      })
    })
  }
  async delay(time) {
    return new Promise((resolve) => setTimeout(resolve, time))
  }
  async getXPathValid(page, pathArr) {
    return new Promise(async (resolve, reject) => {
      try {
        for (let i = 0; i < pathArr.length; i++) {
          const isPathValid = await page.isVisible(pathArr[i])
          console.log('isPathValid :>> ', i, isPathValid)
          if (isPathValid) {
            resolve(pathArr[i])
            break
          } else if (i + 1 === pathArr.length) {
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
  async reduceFacebookUrl(url) {
    const cleaned = url
      .replace(/\?__cft__\[0\].*$/, '')
      .replace(/\?s=single_unit.*$/, '')
      .replace(/\?&set=.*$/, '')
    return cleaned
  }
  async getLink(index, page) {
    return new Promise(async (resolve, reject) => {
      try {
        const pathValid = await this.getXPathValid(page, [
          `//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div/div[4]/div[2]/div/div[2]/div[2]/div[${index}]/div/div/div/div/div/div/div/div[2]/div/div/div/div[2]/div/div/div[2]/a/div[1]/div[2]/div/div[2]/span/div/span[1]/span/span/object/a`,
          `//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div/div[4]/div[2]/div/div[2]/div[3]/div[${index}]/div/div/div/div/div/div/div/div/div/div/div/div[13]/div/div/div[2]/div/div[2]/div/div[2]/span/div/span[1]/span/a`,
          `//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div/div[4]/div[2]/div/div[2]/div[2]/div[${index}]/div/div/div/div/div/div/div/div/div/div/div/div[13]/div/div/div[2]/div/div[2]/div/div[2]/span/div/span[1]/span/a`,
          `//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[2]/div[2]/div/div/div/div/div[4]/div[2]/div/div[2]/div[3]/div[${index}]/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[2]/div/div[2]/div/div[2]/span/div/span[1]/span/span/a`,
          `//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div/div[4]/div[2]/div/div[2]/div/div[3]/div[${index}]/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[2]/div/div[1]/div/a`,
          `//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div/div[4]/div[2]/div/div[2]/div/div[2]/div[${index}]/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[2]/div/div[2]/div/div[2]/span/div/span[3]/span/span/a`,
          `//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div/div[4]/div[2]/div/div[2]/div/div[3]/div[${index}]/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[2]/div/div[2]/div/div[2]/span/div/span[1]/span/span/a`,
          `//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div/div[4]/div[2]/div/div[2]/div/div[2]/div[${index}]/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[2]/div/div[2]/div/div[2]/span/div/span[1]/span/span/a`,
          `//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div/div[4]/div[2]/div/div[2]/div[2]/div[${index}]/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[2]/div/div[2]/div/div[2]/span/div/span[3]/span/span/a`,
          `//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[2]/div[2]/div/div/div/div/div[4]/div[2]/div/div[2]/div[2]/div[${index}]/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[2]/div/div[2]/div/div[2]/span/div/span[3]/span/span/a`,
          `//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[2]/div[2]/div/div/div/div/div[4]/div[2]/div/div[2]/div[2]/div[${index}]/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[2]/div/div[1]/div/a`,
          `//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div/div[4]/div[2]/div/div[2]/div[2]/div[${index}]/div[2]/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[2]/div/div[1]/div/a`,
          `//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div/div[4]/div[2]/div/div[2]/div[2]/div[2]/div[${index}]/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[2]/div/div[1]/div/a`,
          `//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div/div[4]/div[2]/div/div[2]/div[2]/div[2]/div[${index}]/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[2]/div/div[2]/div/div[2]/span/div/span[1]/span/span/a`,
          `//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div/div[4]/div[2]/div/div[2]/div[2]/div[2]/div[${index}]/div/div/div/div/div/div/div/div/div/div/div/div[13]/div/div/div[2]/div/div[1]/div/a`,
          `//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div/div[4]/div[2]/div/div[2]/div[2]/div[${index}]/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[2]/div/div[2]/div/div[2]/span/div/span[1]/span/span/a`,
          `//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div/div[4]/div[2]/div/div[2]/div[2]/div[${index}]/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[2]/div/div[1]/div/a`,
          `//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div/div[4]/div[2]/div/div[2]/div[3]/div[${index}]/div/div/div/div/div/div/div/div/div/div/div/div[2]/div/div/div[2]/div/div[2]/div/div[2]/span/div/span[1]/span/span/a`,
        ])
        await page.hover(pathValid)
        console.log('pathValid :>> ', pathValid)
        await page.waitForTimeout(1000)
        const href = await page.getAttribute(pathValid, 'href')
        // console.log(`The href is: ${href}`)
        resolve(href)
      } catch (error) {
        resolve()
      }
    })
  }
  async getLinkType(link) {
    if (link.includes('/reel')) return 'reel'
    if (link.includes('/videos')) return 'video'
    return ''
  }
  async isWordInString(arrWord, str) {
    return new Promise((resolve) => {
      const rexPattern = new RegExp(arrWord.join('|'), 'i')
      const foundLikeStrings = arrWord.filter((searchString) =>
        rexPattern.test(str),
      )
      resolve(foundLikeStrings)
    })
  }
  async textToNumber(originalString) {
    let returnNumber
    return new Promise((resolve) => {
      try {
        const resultString = originalString.match(/\d+(\.\d+)?/)[0]
        console.log('resultString :>> ', resultString)
        const wordsToFind = ['K', 'M', 'พัน', 'หมื่น', 'แสน', 'ล้าน']
        const rexPattern = new RegExp(wordsToFind.join('|'), 'i')
        const foundStrings = wordsToFind.filter((searchString) =>
          rexPattern.test(originalString),
        )
        console.log('foundStrings :>> ', foundStrings)
        if (foundStrings.length > 0) {
          const kNumbersOnly = resultString
            .match(/[-]{0,1}[\d]*[\.]{0,1}[\d]+/g)
            .map(Number)

          const kRexPattern = new RegExp(['K', 'พัน'].join('|'), 'i')
          const kFoundStrings = ['K', 'พัน'].filter((searchString) =>
            kRexPattern.test(originalString),
          )

          const tkRexPattern = new RegExp(['หมื่น'].join('|'), 'i')
          const tkFoundStrings = ['หมื่น'].filter((searchString) =>
            tkRexPattern.test(originalString),
          )
          console.log('tkFoundStrings :>> ', tkFoundStrings)

          const ttkRexPattern = new RegExp(['แสน'].join('|'), 'i')
          const ttkFoundStrings = ['แสน'].filter((searchString) =>
            ttkRexPattern.test(originalString),
          )

          const mRexPattern = new RegExp(['M', 'ล้าน'].join('|'), 'i')
          const mFoundStrings = ['M', 'ล้าน'].filter((searchString) =>
            mRexPattern.test(originalString),
          )
          if (kFoundStrings.length > 0) {
            returnNumber = kNumbersOnly * 1000
            resolve(returnNumber)
          } else if (tkFoundStrings.length > 0) {
            returnNumber = Number(resultString) * 10000
            resolve(returnNumber)
          } else if (ttkFoundStrings.length > 0) {
            returnNumber = Number(resultString) * 100000
            resolve(returnNumber)
          } else if (mFoundStrings.length > 0) {
            returnNumber = Number(resultString) * 1000000
            resolve(returnNumber)
          }
        } else {
          returnNumber = Number(resultString)
          resolve(returnNumber)
        }
      } catch (error) {
        resolve(0)
      }
    })
  }
  async upload(req, res, folder) {
    try {
      return new Promise((resolve, reject) => {
        const storage = multer.diskStorage({
          destination: function (req, file, cb) {
            cb(null, folder || 'public/uploads')
          },
          filename: function (req, file, cb) {
            cb(null, `${Date.now()}-${file.originalname}`)
          },
        })
        const upload = multer({ storage: storage }).array('files')
        upload(req, res, function (error) {
          if (error instanceof multer.MulterError) {
            reject(error)
          } else {
            resolve(res.req?.files)
          }
        })
      })
    } catch (error) {
      console.log('object :>> ', error)
      return null
    }
  }
  async mkDir(dir) {
    return new Promise(async (resolve, reject) => {
      try {
        const isDirExist = fs.existsSync(dir)
        if (!isDirExist) await mkdirp.sync(dir)
        resolve(dir)
      } catch (error) {
        console.log('error', error)
        reject(error)
      }
    })
  }

  async facebookLogin(account, context, isGetXs) {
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

  async scraperLink(page, link, length) {
    return new Promise(async (resolve, reject) => {
      try {
        let links = []
        await page.waitForTimeout(3000)
        await page.goto(link)
        await page.waitForLoadState('load')
        const hindMenuXpath = await this.getXPathValid(page, [
          '//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div[1]/div/div[1]/div/div/div[2]/div/span/div',
        ])
        if (hindMenuXpath) await page.click(hindMenuXpath)
        let index = 1
        let continueLoop = true
        try {
          while (continueLoop) {
            await page.waitForTimeout(2000)
            await page.evaluate(() => {
              window.scrollBy(0, 1000)
            })
            const link = await this.getLink(index, page)
            if (link) {
              const linkCleaned = await this.reduceFacebookUrl(link)
              links.push(linkCleaned)
            }
            index++
            await page.waitForTimeout(1000)
            if (links.length == length || index > length) continueLoop = false
            console.log('index :>> ', index)
            console.log('links.length :>> ', links.length)
          }
        } catch (error) {
          console.log('error :>> ', error)
          reject()
        } finally {
          resolve(links)
        }
      } catch (error) {
        console.log('object :>> ', error)
        reject(error)
      }
    })
  }

  async scraperLinkAndInitLink(page, link, pageDetail) {
    try {
      return new Promise(async (resolve, reject) => {
        let links = []
        await page.waitForTimeout(3000)
        await page.goto(link)
        await page.waitForLoadState('load')
        let index = 1
        let continueLoop = true
        try {
          while (continueLoop) {
            await page.waitForTimeout(2000)
            await page.evaluate(() => {
              window.scrollBy(0, 1000)
            })
            const link = await this.getLink(index, page)
            if (link) {
              const linkCleaned = await this.reduceFacebookUrl(link)
              console.log(`The linkCleaned is: ${linkCleaned}`)
              const isDulp = await CloneContentDataModel.findOne({
                link: linkCleaned,
              })
              console.log('isDulp :>> ', isDulp)
              if (isDulp) {
                continueLoop = false
              } else {
                const contentType = await this.getLinkType(linkCleaned)
                await CloneContentDataModel.findOneAndUpdate(
                  { link: linkCleaned },
                  {
                    pageName: pageDetail.name,
                    link: linkCleaned,
                    contentType,
                    pageShortName: pageDetail.shortName,
                    type: pageDetail.type,
                    targetGen: pageDetail.targetGen,
                    platform: pageDetail.platform,
                  },
                  {
                    upsert: true,
                  },
                )
                links.push(linkCleaned)
              }
            }
            index++
            await page.waitForTimeout(1000)
          }
        } catch (error) {
          console.log('error :>> ', error)
          reject()
        } finally {
          resolve(links)
        }
      })
    } catch (error) {
      console.log('object :>> ', error)
      return null
    }
  }

  async downloadFile(page, destinationPath, filename) {
    return new Promise(async (resolve, reject) => {
      await page.waitForTimeout(1000)
      const imgLocator = page.locator(
        'img[data-visualcompletion="media-vc-image"]',
      )
      if ((await imgLocator.count()) > 0) {
        const imgSrc = await imgLocator.getAttribute('src')

        if (imgSrc) {
          if (!fs.existsSync(destinationPath)) fs.mkdirSync(destinationPath)
          const response = await page.request.get(imgSrc)
          const buffer = await response.body()
          const fileName = `${destinationPath}/${filename}${
            path.extname(new URL(imgSrc).pathname) || '.jpg'
          }`
          const parentDir = path.resolve(__dirname, '../..')
          const savePath = path.join(parentDir, fileName)
          await fs.writeFileSync(savePath, buffer)
          console.log('Image dowloaded. :>> ')
          resolve(fileName)
        } else {
          console.error('Image source not found.')
          resolve()
        }
      } else {
        console.error('No image with the specified locator found.')
        reject()
      }
    })
  }
  async dowloadImg(page, dir) {
    return new Promise(async (resolve, reject) => {
      const randomNum = Math.floor(Math.random() * 100)
      const fileName = `${Date.now()}_${randomNum}`
      const filePath = await this.downloadFile(page, dir, fileName).catch(
        (err) => {
          console.log('dowloadImg err:>> ')
          reject(err)
        },
      )
      if (filePath) {
        resolve(filePath)
      }
    })
  }

  async stringBetweenStrings(startStr, endStr, str) {
    return new Promise(async (resolve, reject) => {
      const pos = str.indexOf(startStr) + startStr.length
      resolve(str.substring(pos, str.indexOf(endStr, pos)))
    })
  }
  async extractRemainingItems(input) {
    return new Promise(async (resolve, reject) => {
      const regex = /aria-label="[^"]*?(\d+)\sremaining\sitems/
      const match = input.match(regex)
      resolve(match ? Number(match[1]) : null)
    })
  }
  async getDirDirDate() {
    return new Promise(async (resolve, reject) => {
      const date = new Date()
      const year = date.toLocaleString('default', { year: 'numeric' })
      const month = date.toLocaleString('default', { month: '2-digit' })
      const day = date.toLocaleString('default', { day: '2-digit' })
      const formattedDate = year + '/' + month + '/' + day
      console.log(formattedDate)
      resolve(formattedDate)
    })
  }
  async getVideoDurationFFmpeg(filePath) {
    return new Promise((resolve, reject) => {
      const cmd = `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${filePath}"`
      exec(cmd, (error, stdout, stderr) => {
        if (error) return reject(error)
        const duration = parseFloat(stdout.trim())
        resolve(Math.round(duration)) // in seconds
      })
    })
  }

  async cutVideoFFmpeg(dir, filePath, start, duration) {
    const outputPath = `${dir}/sV_${Date.now()}.mp4`
    return new Promise((resolve, reject) => {
      const cmd = `ffmpeg -ss ${start} -i "${filePath}" -t ${duration} -c copy "${outputPath}" -y`
      exec(cmd, (error, stdout, stderr) => {
        if (error) return reject(error)
        resolve(outputPath)
      })
    })
  }
  async getRandomArr(arr, maxReturn) {
    return new Promise((resolve, reject) => {
      const shuffled = arr.sort(() => 0.5 - Math.random())
      const selected = shuffled.slice(0, maxReturn)
      resolve(selected)
    })
  }

  async hindXpath(page) {
    return new Promise(async (resolve, reject) => {
      await page.waitForTimeout(500)
      const hindMenuXpath = await this.getXPathValid(page, [
        '//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div[1]/div/div[1]/div/div/div[2]/div/span/div',
        '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[1]/div/div[2]/div/div/div/div[1]/div',
      ])
      if (hindMenuXpath) {
        await page.click(hindMenuXpath)
        await page.waitForTimeout(500)
      }
      resolve(hindMenuXpath)
    })
  }

  async shareContentToGroup(page, groupName, msg) {
    const inputGroupTB =
      "//input[@role = 'textbox' and (@aria-label='ค้นหากลุ่ม' or @aria-label='Search for groups')]"
    const postBtn =
      "//div[@role = 'button' and (@aria-label='โพสต์' or @aria-label='Post')]"
    return new Promise(async (resolve, reject) => {
      try {
        const inputGroup = await page.locator(inputGroupTB)
        await inputGroup.type(groupName)
        await page.waitForTimeout(4000)
        const groupTxt = await this.getXPathValid(page, [
          `//div[@role='button'][.//span[normalize-space()='${groupName.trim()}']]`,
        ])
        if (!groupTxt) {
          await page.reload()
          await page.waitForLoadState('load')
          resolve(false)
        }
        await page.click(groupTxt)
        await page.waitForTimeout(2000)
        if (msg && msg !== 'undefined') {
          const inputMsg = await page.locator(
            await this.getXPathValid(page, [
              "//div[@role = 'textbox' and (@aria-placeholder='สร้างโพสต์สาธารณะ...' or @aria-placeholder='Create a public post…')]",
              "//div[@role = 'textbox' and (@aria-placeholder='เขียนอะไรหน่อย...' or @aria-placeholder='Write something...')]",
              '//html/body/div[6]/div[1]/div/div[2]/div/div/div/div/div[3]/form/div/div[1]/div/div/div/div[2]/div[1]/div[1]/div[1]/div[1]/div/div/div[1]',
            ]),
          )
          await inputMsg.type(msg)
        }
        await page.click(postBtn)
        await page.waitForTimeout(5000)
        resolve(true)
      } catch (error) {
        console.log('error :>> ', error)
        reject(false)
      }
    })
  }
}
module.exports = UtilHandler
