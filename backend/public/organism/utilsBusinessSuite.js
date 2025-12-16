const rootDir = 'C:\\Social-Monitor\\backend\\public\\organism'

const delay = (time) => {
  return new Promise((resolve) => setTimeout(resolve, time))
}
const getXPathValid = (page, pathArr) => {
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
const login = (context, account) => {
  try {
    return new Promise(async (resolve, reject) => {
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
      if (account.pageShortName) {
        cookies.push({
          name: 'i_user',
          value: account.pageShortName,
          path: '/',
          domain: '.facebook.com',
        })
      }
      context.addCookies(cookies)
      const page = await context.newPage()
      resolve(page)
    })
  } catch (error) {
    console.log('object :>> ', error)
    return null
  }
}
const switchPage = (page, pageName) => {
  try {
    return new Promise(async (resolve) => {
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
      if (pageNameText == pageName) {
        resolve(page)
      } else {
        await page.waitForTimeout(3000)
        await page.click(
          await getXPathValid(page, [
            '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[3]/div/div/div[1]/div/div/div[1]/div/div[2]/div/a',
            '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[3]/div/div/div[1]/div/div/div[1]/div/div[2]/div/div/div/div/div/div/div',
          ]),
        )
        await page.waitForTimeout(1000)
        const inputMsg = await page.locator(
          await getXPathValid(page, [
            '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[2]/div/div/div[1]/div[1]/div/div/div/div[1]/div[2]/div[1]/div/div[2]/div/div/div/div[1]/div[2]/div/div/input',
          ]),
        )
        await inputMsg.type(pageName)
        await page.waitForTimeout(3000)
        await page.click(
          await getXPathValid(page, [
            '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[2]/div/div/div[1]/div[1]/div/div/div/div[1]/div[2]/div[2]/div/div/div[2]/div[2]/div/div/div/div[2]/div[2]/div/div/div/div',
          ]),
        )
        await page.waitForTimeout(3000)
        await page.reload()
        await page.waitForLoadState('load')
        resolve(page)
      }
    })
  } catch (error) {
    console.log('object :>> ', error)
    return null
  }
}
const getTomorrowDate = () => {
  const today = new Date()
  const tomorrow = new Date(today)
  tomorrow.setDate(today.getDate() + 1)

  const dd = String(tomorrow.getDate()).padStart(2, '0')
  const mm = String(tomorrow.getMonth() + 1).padStart(2, '0')
  const yyyy = tomorrow.getFullYear()
  const formatted = `${dd}/${mm}/${yyyy}`
  return formatted
}
const getRandomMinutes = () => {
  const randomNum = Math.floor(Math.random() * 60)
  return String(randomNum).padStart(2, '0')
}
const getRandomHour = (h) => {
  const hours = [7, 8, 9, 14, 15, 17, 18, 19, 20, 21, 22, 23]
  const randomHours = hours[Math.floor(Math.random() * hours.length)]
  return `${randomHours}`
}
const postContentSchedule = async (page, contentData, date, hour, account) => {
  return new Promise(async (resolve, reject) => {
    try {
      console.log('contentData :>> ', contentData.msg)
      await page.waitForTimeout(3000)
      if (
        contentData.contentType === 'img' ||
        contentData.contentType === 'album'
      ) {
        await page.goto(
          'https://business.facebook.com/latest/composer/?ref=biz_web_home_create_post&nav_ref=internal_nav&context_ref=HOME',
        )
        await page.waitForTimeout(8000)
        const chooseXPath = await getXPathValid(page, [
          "//div[@aria-label='เลือกการเพิ่มรูปภาพ']",
          "//div[@aria-label='เพิ่มรูปภาพ/วิดีโอ']",
          '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div[1]/div/div/div/div/div/div[2]/div/div/div[1]/div[1]/div[2]/div/div[2]/div[1]/div[2]/div[2]/div/div/div/div',
        ])
        await page.hover(chooseXPath)
        await page.waitForTimeout(5000)
        const [fileChooser] = await Promise.all([
          page.waitForEvent('filechooser'),
          page.click(chooseXPath),
        ])
        const updatedPaths = contentData.files.map(
          (path) => `${rootDir}${path}`,
        )
        console.log('updatedPaths :>> ', updatedPaths)
        await fileChooser.setFiles(updatedPaths)

        const elementXPath = await getXPathValid(page, [
          "//div[@aria-label='เขียนในกล่องโต้ตอบเพื่อเพิ่มข้อความในโพสต์ของคุณ']",
          '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div/div/div[1]/div[2]/div/div/div/div/div/div[2]/div/div[1]/div/div/div[1]/div[1]/div/div[3]/div/div[2]/div[1]/div[2]/div[1]/div/div/div[2]/div/div/div/div[1]/div[2]/div/div/div/div[1]',
        ])
        await page.locator(elementXPath).first().click()
        await page.waitForTimeout(5000)
        const inputMsg = await page.locator(
          await getXPathValid(page, [elementXPath]),
        )
        if (account?.cr && contentData.displayName) {
          await inputMsg.type(
            `${contentData.msg} \n${account.cr} ${contentData.displayName}`,
          )
        } else {
          await inputMsg.type(contentData.msg)
        }
        const scheduleBtnXPath = await getXPathValid(page, [
          "//input[@aria-label='กำหนดวันที่และเวลา']",
          '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div[1]/div/div/div/div/div/div[2]/div/div/div[1]/div[1]/div[4]/div/div/div[1]/div[2]/div/div[2]/div[2]',
          '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div/div/div[1]/div/div/div/div/div/div[2]/div/div/div[1]/div[1]/div[5]/div/div/div[1]/div[2]/div/div[2]/div[2]',
        ])
        if (scheduleBtnXPath) {
          page.click(scheduleBtnXPath)
        }
        await page.waitForTimeout(5000)
        const dataInput = await getXPathValid(page, [
          '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div/div/div[1]/div/div/div/div/div/div/div[2]/div/div[1]/div/div/div[1]/div[1]/div/div[5]/div/div/div[1]/div[2]/div[2]/div[2]/div[2]/div/div[2]/div/div/div/div[1]/div/div[2]/div/div/div/div[1]/div[2]/div/div/input',
          '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div/div/div[1]/div/div/div/div/div/div/div[2]/div/div[1]/div/div/div[1]/div[1]/div/div[4]/div/div/div[1]/div[2]/div[2]/div[2]/div[2]/div/div[2]/div/div/div/div[1]/div/div[2]/div/div/div/div[1]/div[2]/div/div/input',
          '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div/div/div[1]/div/div/div/div/div/div[2]/div/div/div[1]/div[1]/div[5]/div/div/div[1]/div[2]/div[2]/div[2]/div[2]/div/div[2]/div/div/div/div[1]/div/div[2]/div/div/div/div[1]/div[2]/div/div/input',
          '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div/div/div[1]/div/div/div/div/div/div[2]/div/div/div[1]/div[1]/div[4]/div/div/div[1]/div[2]/div[2]/div[2]/div[2]/div/div[2]/div/div/div/div[1]/div/div[2]/div/div/div/div[1]/div[2]/div/div/input',
        ])

        console.log('dateSchedule :>> ', date)
        if (!dataInput) reject('dataInput')
        await page.fill(dataInput, '')
        await page.fill(dataInput, date)
        await page.waitForTimeout(2000)
        page.click("//input[@aria-label='ชั่วโมง']")
        await page.waitForTimeout(1000)
        const inputH = await page.locator(
          await getXPathValid(page, ["//input[@aria-label='ชั่วโมง']"]),
        )
        const inputM = await page.locator(
          await getXPathValid(page, ["//input[@aria-label='นาที']"]),
        )
        await inputH.type(getRandomHour(hour))
        await inputM.type(getRandomMinutes())
        await page.waitForTimeout(1000)
        await page.click(
          await getXPathValid(page, [
            '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div/div/div[1]/div/div/div/div/div/div[2]/div/div/div[1]/div[2]/div/div/div/div/div[1]/div[2]/div[2]/div/div[2]/div',
            '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div/div/div[1]/div/div/div/div/div/div/div[2]/div/div[1]/div/div/div[2]/div/div/div/div/div/div[1]/div[2]/div[2]/div/div[2]/div',
          ]),
        )
        await page.waitForTimeout(3000)
        const promoteXpath = await getXPathValid(page, [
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
        await page.waitForTimeout(15000)
        resolve(contentData.dir)
      } else if (contentData.contentType === 'reel') {
        await page.goto('https://business.facebook.com/latest/reels_composer')
        await page.waitForTimeout(2000)
        const closeIconXpath = await getXPathValid(page, [
          '//html/body/div[5]/div[1]/div[1]/div/div/div/div/div/div/div[2]/div',
        ])
        if (closeIconXpath) await page.click(closeIconXpath)
        await page.waitForTimeout(5000)
        const [fileChooser] = await Promise.all([
          page.waitForEvent('filechooser'),
          page.click(
            '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div/div/div[1]/div/div/div/div/div/div[2]/div/div[1]/div/div/div[1]/div[1]/div/div/div[2]/div/div[2]/div[1]/div[2]/div/div/div[1]/div',
          ),
        ])
        const updatedPaths = contentData.files.map(
          (path) => `${rootDir}${path}`,
        )
        await fileChooser.setFiles(updatedPaths)
        await page.waitForTimeout(60000)
        const elementXPath = await getXPathValid(page, [
          "//div[@aria-label='อธิบายให้ผู้คนทราบว่าคลิป Reels มีเนื้อหาเกี่ยวกับอะไร']",
        ])
        await page.locator(elementXPath).first().click()
        await page.waitForTimeout(2000)
        const inputMsg = await page.locator(
          await getXPathValid(page, [elementXPath]),
        )
        console.log('account :>> ', account.cr && contentData.displayName)
        if (account.cr && contentData.displayName) {
          await inputMsg.type(
            `${contentData.msg} \n${account.cr} ${contentData.displayName}`,
          )
        } else {
          await inputMsg.type(contentData.msg)
        }
        await page.waitForTimeout(2000)
        const next1Xpath = await getXPathValid(page, [
          '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div/div/div[1]/div/div/div/div/div/div[2]/div/div[1]/div/div/div[2]/div/div/div/div[2]/div/div/div[2]/div',
          '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div[1]/div/div/div/div/div/div/div/div[2]/div/div[1]/div/div/div[2]/div/div/div/div[2]/div/div/div[2]/div',
        ])
        await page.click(next1Xpath)
        await page.waitForTimeout(5000)
        await page.click(next1Xpath)
        page.click(
          await getXPathValid(page, [
            '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div/div/div[1]/div/div/div/div/div/div[2]/div/div[1]/div/div/div[1]/div[1]/div/div/div[1]/div/div/div[1]/div[2]/div[2]/div[2]',
            '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div/div/div[1]/div/div/div/div/div/div[2]/div/div[1]/div/div/div[1]/div[1]/div/div[3]/div[2]/div/div/div[1]/div[2]/div[2]/div[2]',
            '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div[1]/div/div/div/div/div/div/div/div[2]/div/div[1]/div/div/div[2]/div/div/div/div[2]/div/div/div[2]/div',
            '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div[1]/div/div/div/div/div/div/div/div[2]/div/div[1]/div/div/div[1]/div[1]/div/div/div/div[1]/div/div/div[2]/div[1]/div[2]/div/div[2]',
          ]),
        )
        await page.waitForTimeout(5000)
        const dataInput = await getXPathValid(page, [
          '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div/div/div[1]/div/div/div/div/div/div[2]/div/div[1]/div/div/div[1]/div[1]/div/div/div[1]/div/div/div[1]/div[2]/div[3]/div/div[2]/div[2]/div/div[1]/div/div[1]/div/div[2]/div/div/div/div[1]/div[2]/div/div/input',
          '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div/div/div[1]/div/div/div/div/div/div[2]/div/div[1]/div/div/div[1]/div[1]/div/div[3]/div[2]/div/div/div[1]/div[2]/div[3]/div/div[2]/div[2]/div/div/div/div[1]/div/div[2]/div/div/div/div[1]/div[2]/div/div/input',
          '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div/div/div/div/div/div/div/div/div[2]/div/div[1]/div/div/div[1]/div[1]/div/div/div/div[1]/div/div/div[2]/div[1]/div[2]/div[2]/div[1]/div[2]/div[2]/div/div/div/div[1]/div/div[2]/div/div/div/div[1]/div[2]/div/div/input',
        ])
        console.log('dateSchedule :>> ', date)
        if (!dataInput) reject('dataInput')
        await page.fill(dataInput, '')
        await page.fill(dataInput, date)
        await page.waitForTimeout(2000)
        page.click("//input[@aria-label='ชั่วโมง']")
        await page.waitForTimeout(1000)
        const inputH = await page.locator(
          await getXPathValid(page, ["//input[@aria-label='ชั่วโมง']"]),
        )
        const inputM = await page.locator(
          await getXPathValid(page, ["//input[@aria-label='นาที']"]),
        )
        await inputH.type(getRandomHour(hour))
        await inputM.type(getRandomMinutes())

        await page.waitForTimeout(1000)
        await page.click(
          await getXPathValid(page, [
            '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div/div/div[1]/div/div/div/div/div/div[2]/div/div[1]/div/div/div[2]/div/div/div/div[2]/div/div/div[2]/div',
          ]),
        )
        await page.waitForTimeout(3000)
        const promoteXpath = await getXPathValid(page, [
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
      }
    } catch (error) {
      console.log('object :>> ', error)
      reject(error)
    }
  })
}
const postStorySchedule = async (page, contentData, date, hour) => {
  return new Promise(async (resolve, reject) => {
    try {
      console.log('contentData :>> ', contentData.msg)
      await page.waitForTimeout(3000)
      await page.goto('https://business.facebook.com/latest/story_composer')
      await page.waitForTimeout(5000)
      const closeIconXpath = await getXPathValid(page, [
        '//html/body/div[5]/div[1]/div[1]/div/div/div/div/div/div/div[2]/div',
      ])
      if (closeIconXpath) await page.click(closeIconXpath)
      await page.waitForLoadState('load')

      const [fileChooser] = await Promise.all([
        page.waitForEvent('filechooser'),
        page.click(
          '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div/div/div/div/div/div/div[2]/div/div[1]/div/div/div[1]/div[1]/div/div[2]/div/div[2]/div[1]/div[2]/div/div/div/div/div[2]/div/div',
        ),
      ])
      let updatedPaths = ''
      if (contentData.duration > 29) {
        updatedPaths = contentData.shortVideo.map((path) => `${rootDir}${path}`)
      } else {
        updatedPaths = contentData.files.map((path) => `${rootDir}${path}`)
      }

      await fileChooser.setFiles(updatedPaths)
      await page.waitForTimeout(20000)
      const setTimeXpath = await getXPathValid(page, [
        '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div/div/div/div/div/div/div[2]/div/div[1]/div/div/div[1]/div[1]/div/div[4]/div/div/div[1]/div[2]/div/div[2]/div[2]',
      ])
      await page.click(setTimeXpath)
      await page.waitForTimeout(5000)
      const dataInput = await getXPathValid(page, [
        '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div/div/div/div/div/div/div[2]/div/div[1]/div/div/div[1]/div[1]/div/div[4]/div/div/div[1]/div[2]/div[2]/div[2]/div[2]/div/div[2]/div/div/div/div[1]/div/div[2]/div/div/div/div[1]/div[2]/div/div/input',
      ])
      console.log('dateSchedule :>> ', date)
      if (!dataInput) reject('dataInput')
      await page.fill(dataInput, '')
      await page.fill(dataInput, date)
      await page.waitForTimeout(2000)
      page.click("//input[@aria-label='ชั่วโมง']")
      await page.waitForTimeout(1000)
      const inputH = await page.locator(
        await getXPathValid(page, ["//input[@aria-label='ชั่วโมง']"]),
      )
      const inputM = await page.locator(
        await getXPathValid(page, ["//input[@aria-label='นาที']"]),
      )
      await inputH.type(getRandomHour(hour))
      await inputM.type(getRandomMinutes())

      await page.waitForTimeout(3000)
      await page.click(
        await getXPathValid(page, [
          '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div/div/div/div/div/div/div[2]/div/div[1]/div/div/div[2]/div/div/div/div/div/div/div[2]/div',
        ]),
      )
      // await page.waitForTimeout(3000)
      // const promoteXpath = await getXPathValid(page, [
      //   '//html/body/span/div/div[1]/div[1]/div/div/div/div/div[3]/div/div[1]/div',
      //   '//html/body/span/div/div[1]/div[1]/div/div/div/div/div[1]/div[2]/span/div',
      //   '//html/body/div[7]/div[1]/div[1]/div/div/div/div/div/div[1]/div[2]/div[1]/div/span/div',
      //   '//html/body/span/div/div[1]/div[1]/div/div/div/div/div/div[1]/div[2]/div[1]/div/span/div',
      //   '//html/body/div[8]/div[1]/div[1]/div/div/div/div/div/div[1]/div[2]/div[1]/div/span/div',
      //   '//html/body/div[7]/div[1]/div[1]/div/div/div/div/div[1]/div[2]/span/div',
      // ])
      // console.log('promoteXpath :>> ', promoteXpath)
      // if (promoteXpath) {
      //   await page.hover(promoteXpath)
      //   await page.waitForTimeout(1000)
      //   await page.click(promoteXpath)
      // }
      await page.waitForTimeout(15000)
      resolve(contentData.dir)
    } catch (error) {
      console.log('object :>> ', error)
      reject(error)
    }
  })
}
const postStoryWithPath = async (page, fileDir, date, hour) => {
  return new Promise(async (resolve, reject) => {
    try {
      await page.waitForTimeout(3000)
      await page.goto('https://business.facebook.com/latest/story_composer')
      await page.waitForTimeout(5000)
      const closeIconXpath = await getXPathValid(page, [
        '//html/body/div[5]/div[1]/div[1]/div/div/div/div/div/div/div[2]/div',
      ])
      if (closeIconXpath) await page.click(closeIconXpath)
      await page.waitForLoadState('load')

      const [fileChooser] = await Promise.all([
        page.waitForEvent('filechooser'),
        page.click(
          '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div/div/div/div/div/div/div[2]/div/div[1]/div/div/div[1]/div[1]/div/div[2]/div/div[2]/div[1]/div[2]/div/div/div/div/div[2]/div/div',
        ),
      ])

      await fileChooser.setFiles(fileDir)
      await page.waitForTimeout(20000)
      const setTimeXpath = await getXPathValid(page, [
        '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div/div/div/div/div/div/div[2]/div/div[1]/div/div/div[1]/div[1]/div/div[4]/div/div/div[1]/div[2]/div/div[2]/div[2]',
      ])
      await page.click(setTimeXpath)
      await page.waitForTimeout(5000)
      const dataInput = await getXPathValid(page, [
        '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div/div/div/div/div/div/div[2]/div/div[1]/div/div/div[1]/div[1]/div/div[4]/div/div/div[1]/div[2]/div[2]/div[2]/div[2]/div/div[2]/div/div/div/div[1]/div/div[2]/div/div/div/div[1]/div[2]/div/div/input',
      ])
      console.log('dateSchedule :>> ', date)
      if (!dataInput) reject('dataInput')
      await page.fill(dataInput, '')
      await page.fill(dataInput, date)
      await page.waitForTimeout(2000)
      page.click("//input[@aria-label='ชั่วโมง']")
      await page.waitForTimeout(1000)
      const inputH = await page.locator(
        await getXPathValid(page, ["//input[@aria-label='ชั่วโมง']"]),
      )
      const inputM = await page.locator(
        await getXPathValid(page, ["//input[@aria-label='นาที']"]),
      )
      await inputH.type(getRandomHour(hour))
      await inputM.type(getRandomMinutes())

      await page.waitForTimeout(3000)
      await page.click(
        await getXPathValid(page, [
          '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/span/div/div/div[1]/div[1]/div/div[2]/div/div/div/div/div/div/div/div[2]/div/div[1]/div/div/div[2]/div/div/div/div/div/div/div[2]/div',
        ]),
      )
      await page.waitForTimeout(15000)
      resolve(contentData.dir)
    } catch (error) {
      console.log('object :>> ', error)
      reject(error)
    }
  })
}

module.exports = {
  delay,
  getXPathValid,
  login,
  switchPage,
  getTomorrowDate,
  getRandomMinutes,
  getRandomHour,
  postContentSchedule,
  postStorySchedule,
  postStoryWithPath,
}
