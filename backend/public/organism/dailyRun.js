const playwright = require('playwright')
const browserType = 'chromium'
const browserTimeOut = 1000 * 1 * 30 // 30 s
const headlessBrowser = false
const { delay, login, autoLike, requestFriend } = require('./utils')
const concurrencyLimit = 2
const limitCount = 5
const maxCountReactAddFriend = 5
const linkFavorite = 'https://web.facebook.com/?filter=favorites&sk=h_chr'
const accounts = [
  {
    name: 'Milk Exi',
    facebookId: '100032602608941',
    facebookXs: '31%3A1m1bFRv4wRzolw%3A2%3A1757339535%3A-1%3A-1',
    requestFriend: true,
  },
]

const mainAction = async (account) => {
  return new Promise(async (resolve) => {
    const browser = await playwright[browserType].launch({
      headless: headlessBrowser,
    })
    try {
      const context = await browser.newContext()
      context.setDefaultTimeout(browserTimeOut)
      const page = await login(context, account, false)
      await page.waitForTimeout(3000)
      await autoLike(page, linkFavorite, limitCount)
      if (account.requestFriend)
        await requestFriend(page, maxCountReactAddFriend)
    } catch (error) {
      console.log('error account:>> ', account.name)
    } finally {
      browser.close()
      resolve()
    }
  })
}

const processItem = async (index, account, accounts) => {
  return new Promise(async (resolve) => {
    if (index + 1 > concurrencyLimit) await delay(5000)
    console.log(`Processed item: ${index} | ${account.name}`)
    await mainAction(account, accounts)
    resolve(account.name)
  })
}

const runWithConcurrency = async (accounts, concurrencyLimit) => {
  const results = []
  const executing = new Set()
  for (const [index, account] of accounts.entries()) {
    const promise = processItem(index, account, accounts).then((result) => {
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
