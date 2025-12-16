const playwright = require('playwright')
const fs = require('fs').promises
const browserType = 'chromium'
const {
  delay,
  login,
  switchPage,
  getRandomHour,
  postContentSchedule,
} = require('./utilsBusinessSuite')

const browserTimeOut = 1000 * 30 // 30 s
const headlessBrowser = false
const concurrencyLimit = 1
const dateCount = 15
const beginDate = '9/09/2025' // DD/MM/YYYY
const accounts = [
  {
    fullName: 'Milk Exi',
    facebookId: '100032602608941',
    facebookXs: '31%3A1m1bFRv4wRzolw%3A2%3A1757339535%3A-1%3A-1',
    pageName: 'แจกวาร์ป V1',
    dir: '../Pinterest/silly_cats',
    quotes: [
      'วันนี้อาจไม่สมบูรณ์แบบ แต่คุณก็ยังเก่งที่เดินมาถึงตรงนี้ได้ 🦋',
      'แค่หายใจอยู่ก็ถือว่าคุณกำลังชนะแล้ว 🦋',
      'อย่าลืมว่าคุณก็สมควรได้รับความรัก ความสุข และการพักผ่อนเหมือนกัน 🦋',
      'ไม่เป็นไรนะ พรุ่งนี้ก็ยังมีโอกาสให้เริ่มใหม่เสมอ 🦋',
      'คุณไม่ได้เดินคนเดียว โลกยังคอยโอบกอดคุณอยู่ 🦋',
      'ทุกก้าวเล็ก ๆ ที่คุณเดินไปข้างหน้า มีค่ามากกว่าที่คุณคิด 🦋',
      'บางวันเราอาจอ่อนแอได้ แต่ก็ไม่ได้หมายความว่าเราไม่เข้มแข็ง 🦋',
      'คุณมีคุณค่าเสมอ แม้ในวันที่คุณไม่เห็นมันก็ตาม 🦋',
      'แสงสว่างอาจจะยังมาไม่ถึง แต่เชื่อเถอะว่ามันกำลังเดินทางมา 🦋',
      'คุณเก่งมากแล้วที่ยังยืนอยู่ตรงนี้ได้ 🦋',
    ],
  },
]
const fetchContent = async (quotes, dir) => {
  try {
    return new Promise(async (resolve) => {
      const randomQuot = Math.floor(Math.random() * quotes.length)
      const files = await fs.readdir(dir)
      console.log('files :>> ', files)
      const random = Math.floor(Math.random() * files.length)
      const fileDir = `${dir.replace(/^(.){2}/, '')}/${files[random]}`
      console.log('file :>> ', fileDir)
      const content = {
        msg: quotes[randomQuot],
        contentType: 'img',
        files: [fileDir],
      }
      resolve(content)
    })
  } catch (error) {
    console.error('Error occurred:', error)
    throw error
  } finally {
  }
}
const plusDate = (dateString, plus) => {
  const [day, month, year] = dateString.split('/').map(Number) // Parse day, month, year
  const date = new Date(year, month - 1, day) // Create Date object (month is 0-based)
  date.setDate(date.getDate() + plus) // Add one day
  const newDay = String(date.getDate()).padStart(2, '0') // Ensure two-digit day
  const newMonth = String(date.getMonth() + 1).padStart(2, '0') // Ensure two-digit month
  const newYear = date.getFullYear()
  return `${newDay}/${newMonth}/${newYear}` // Return in DD/MM/YYYY format
}
function normalizeDate(beginDateStr) {
  const [day, month, year] = beginDateStr.split('/')
  const beginDate = new Date(`${year}-${month}-${day}`)

  // Get tomorrow at midnight
  const today = new Date()
  const tomorrow = new Date(today)
  tomorrow.setHours(0, 0, 0, 0)
  tomorrow.setDate(today.getDate() + 1)

  // Helper to format DD/MM/YYYY
  const formatDate = (date) => {
    const d = String(date.getDate()).padStart(2, '0')
    const m = String(date.getMonth() + 1).padStart(2, '0')
    const y = date.getFullYear()
    return `${d}/${m}/${y}`
  }

  // Compare and return
  return beginDate < tomorrow ? formatDate(tomorrow) : beginDateStr
}
const getDateList = () => {
  const result = []
  return new Promise((resolve) => {
    for (let dateIndex = 0; dateIndex < dateCount; dateIndex++) {
      const date = plusDate(normalizeDate(beginDate), dateIndex)
      result.push(date)
    }
    resolve(result)
  })
}
const mainAction = async (account, date) => {
  return new Promise(async (resolve) => {
    const browser = await playwright[browserType].launch({
      headless: headlessBrowser,
    })
    try {
      const context = await browser.newContext()
      context.setDefaultTimeout(browserTimeOut)
      const page = await login(context, account, true)
      await switchPage(page, account.pageName)
      await page.waitForTimeout(3000)
      const contentData = await fetchContent(account.quotes, account.dir)
      console.log('contentData :>> ', contentData)
      const hour = getRandomHour()
      const postResult = await postContentSchedule(
        page,
        contentData,
        date,
        hour,
      )
      console.log('postResult :>> ', postResult)

      resolve(postResult)
    } catch (error) {
      console.log('error :>> ', error)
      resolve()
    } finally {
      browser.close()
      resolve()
    }
  })
}

const processItem = async (index, account) => {
  return new Promise(async (resolve) => {
    if (index + 1 > concurrencyLimit) await delay(5000)
    const dateList = await getDateList()
    console.log('dateList :>> ', dateList)
    for (const [dateIndex, date] of dateList.entries()) {
      console.log(`Processed item: ${index} | ${account.pageName}`)
      await mainAction(account, date)
      if (dateIndex === dateList.count) resolve(account.pageName)
    }
  })
}

const runWithConcurrency = async (accounts, concurrencyLimit) => {
  const results = []
  const executing = new Set()
  for (const [index, account] of accounts.entries()) {
    const promise = processItem(index, account).then((result) => {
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

const main = async () => {
  console.log(`Starting with concurrency limit: ${concurrencyLimit}`)
  const results = await runWithConcurrency(accounts, concurrencyLimit)
  console.log('All items processed:', results)
  process.exit()
}
main()
