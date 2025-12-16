const rootDir = 'C:\\Social-Monitor\\backend\\public\\organism'
const rootDirTank = 'C:\\Social-Monitor\\backend\\public\\organism'
const fs = require('fs').promises
const {
  fetchCloneContentReelBytype,
  fetchContentDataBytype,
  fetchContentDataByQuery,
} = require('./mongodbConnector')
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
const getRandomArr = (arr, maxReturn) => {
  const shuffled = arr.sort(() => 0.5 - Math.random())
  const selected = shuffled.slice(0, maxReturn)
  return selected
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
const getReelContentData = async (type) => {
  return new Promise(async (resolve) => {
    const clonecontentdatasDB = await fetchCloneContentReelBytype(type)
    resolve(clonecontentdatasDB)
  })
}
const getContentData = async (type) => {
  return new Promise(async (resolve) => {
    const clonecontentdatasDB = await fetchContentDataBytype(type)
    resolve(clonecontentdatasDB)
  })
}
const getContentDataByQuery = async (query) => {
  return new Promise(async (resolve) => {
    const clonecontentdatasDB = await fetchContentDataByQuery(query)
    resolve(clonecontentdatasDB)
  })
}
const likeContent = (page) => {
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
        const isSame = Math.random() < 0.5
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
const inputMsg = (page, msg, cr, displayName) => {
  return new Promise(async (resolve, reject) => {
    const inputMsgXpath0 = await getXPathValid(page, [
      '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[3]/form/div/div/div[1]/div/div[3]/div[1]/div[2]/div/div/div/div/div[1]/div[1]/div[2]/div/div[1]/div[1]',
      '//html/body/div[1]/div/div/div[1]/div/div[5]/div/div/div[3]/form/div/div/div[1]/div/div[3]/div[1]/div[2]/div/div/div/div/div[1]/div[1]/div[2]/div/div[1]/div[1]',
    ])
    console.log('inputMsgXpath0 :>> ', inputMsgXpath0)
    await page.waitForTimeout(10000)
    if (inputMsgXpath0) {
      console.log('Msg :>> ', msg)
      await page.waitForTimeout(5000)
      await page.click(inputMsgXpath0)
      const inputMsg = await page.locator(inputMsgXpath0)
      if (!cr || !displayName) {
        await inputMsg.type(msg)
      } else {
        await inputMsg.type(`${msg} \n${cr} ${displayName}`)
      }
      resolve(inputMsgXpath0)
    } else {
      resolve(false)
    }
  })
}
const autoLike = async (page, link, maxCountReact) => {
  return new Promise(async (resolve) => {
    try {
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
        const isLikeContent = await likeContent(page)
        if (isLikeContent) countReact++
        index++
        if (index == 30 || countReact == maxCountReact) {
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
const shareContent = (page, groupName) => {
  const searchTextBox =
    "//input[@role = 'textbox' and (@aria-label='ค้นหากลุ่ม' or @aria-label='Search for groups')]"
  const postBtn =
    "//div[@role = 'button' and (@aria-label='โพสต์' or @aria-label='Post')]"
  const groupTxt =
    '//html/body/div[1]/div/div[1]/div/div[4]/div/div/div[1]/div/div[2]/div/div/div/div/div[2]/div/div[2]/div[2]/div/div/div/div[2]/div/div[1]/div/div/div[2]/div/div/div'
  const groupTxt1 =
    '//html/body/div[1]/div/div/div[1]/div/div[4]/div/div/div[1]/div/div[2]/div/div/div/div/div[2]/div/div[2]/div[2]/div/div/div/div[2]/div/div[1]/div/div/div[2]/div/div/div'

  return new Promise(async (resolve, reject) => {
    const shareBtn = await getXPathValid(page, [
      "//div[@role = 'button' and (@aria-label='ส่งลิงก์นี้ให้เพื่อนหรือโพสต์ลงในโปรไฟล์ของคุณ' or @aria-label='Send this to friends or post it on your profile.' or @aria-label='แชร์')]",
    ])
    if (shareBtn) {
      try {
        await page.waitForTimeout(5000)
        await page.click(shareBtn)
        await page.waitForTimeout(5000)
        await page.click(
          await getXPathValid(page, [
            '//html/body/div[1]/div/div[1]/div/div[4]/div/div/div[1]/div/div[2]/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div[6]/div/div/div/div/div/div[2]/div/div/div[5]/div',
            '//html/body/div[1]/div/div[1]/div/div[4]/div/div/div[1]/div/div[2]/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div[5]/div/div/div/div/div/div[2]/div/div/div[4]/div',
            '//html/body/div[1]/div/div[1]/div/div[4]/div/div/div[1]/div/div[2]/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div[6]/div/div/div/div/div/div[2]/div/div/div[4]/div',
            '//html/body/div[1]/div/div[1]/div/div[4]/div/div/div[1]/div/div[2]/div/div/div/div/div/div/div[2]/div[2]/div/div/div/div[6]/div/div/div/div/div/div[5]/div',
          ]),
        )
        await page.waitForTimeout(5000)
        const inputGroup = await page.locator(searchTextBox)
        await inputGroup.type(groupName)
        await page.waitForTimeout(4000)
        const isGroupVisible = await page.isVisible(groupTxt)
        const isGroup1Visible = await page.isVisible(groupTxt1)
        // console.log(
        //   'isGroupVisible===================>',
        //   isGroupVisible || isGroup1Visible,
        // )
        if (isGroupVisible || isGroup1Visible) {
          await page.click(await getXPathValid(page, [groupTxt, groupTxt1]))
          await page.waitForTimeout(2000)
          await page.click(postBtn)
          await page.waitForTimeout(5000)
          resolve(shareBtn)
        } else {
          await page.reload()
          await page.waitForLoadState('load')
          resolve(shareBtn)
        }
      } catch (error) {
        console.log('error :>> ', error)
        resolve(false)
      }
    } else {
      resolve(shareBtn)
    }
  })
}
const facebookPostReel = async (page, ctD, cr) => {
  return new Promise(async (resolve, reject) => {
    try {
      let isInputMsg = false
      await page.goto('https://web.facebook.com/')
      await page.waitForLoadState('load')
      await page.waitForTimeout(15000)
      const postReelsBtnXpath = await getXPathValid(page, [
        '//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div[2]/div/div/div/div[2]/div/div[2]/div/div/div/div[2]/div[3]',
        '//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div[2]/div/div/div/div[3]/div/div[2]/div/div/div/div[2]/div[3]',
        '//html/body/div[1]/div/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div[2]/div/div/div/div[3]/div/div[2]/div/div/div/div[2]/div[3]',
        '//html/body/div[1]/div/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div[2]/div/div/div/div[2]/div/div[2]/div/div/div/div[2]/div[3]',
        '//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div[2]/div/div/div/div[2]/div/div[2]/div/div/div/div[2]/div[3]',
      ])
      if (postReelsBtnXpath) await page.click(postReelsBtnXpath)
      await page.waitForTimeout(3000)
      const [fileChooser] = await Promise.all([
        page.waitForEvent('filechooser'),
        page
          .locator(
            await getXPathValid(page, [
              '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[3]/form/div/div/div[1]/div/div[3]/div[1]/div[2]/div/div/div[1]/div/div',
              '//html/body/div[1]/div/div/div[1]/div/div[5]/div/div/div[3]/form/div/div/div[1]/div/div[3]/div[1]/div[2]/div/div/div[1]/div/div',
            ]),
          )
          .click(),
      ])
      const updatedPaths = ctD.files.map((path) => `${rootDir}${path}`)
      await fileChooser.setFiles(updatedPaths)
      await page.waitForTimeout(10000)
      const nextBtn1 = await getXPathValid(page, [
        "//div[@role = 'button' and (@aria-label='ถัดไป' or @aria-label='next')]",
      ])
      console.log('nextBtn1 :>> ', nextBtn1)
      if (nextBtn1) await page.click(nextBtn1)
      await page.waitForTimeout(1000)
      const nextBtn2 = await getXPathValid(page, [
        "//div[@role = 'button' and (@aria-label='ถัดไป' or @aria-label='next')]",
        '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[3]/form/div/div/div[1]/div/div[4]/div[2]/div[2]/div[1]',
      ])
      console.log('nextBtn2 :>> ', nextBtn2)
      await page.waitForTimeout(1000)
      isInputMsg = await inputMsg(page, ctD.msg, cr, ctD.displayName)
      if (nextBtn2) await page.click(nextBtn2)
      if (isInputMsg) await page.waitForTimeout(20000)
      await page.waitForTimeout(1000)
      const nextBtn3 = await getXPathValid(page, [
        "//div[@role = 'button' and (@aria-label='ถัดไป' or @aria-label='next')]",
        '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[3]/form/div/div/div[1]/div/div[4]/div[2]/div[2]/div[1]',
      ])
      await page.waitForTimeout(1000)
      isInputMsg = await inputMsg(page, ctD.msg, cr, ctD.displayName)
      console.log('nextBtn3 :>> ', nextBtn3)
      if (nextBtn3) await page.click(nextBtn3)
      if (isInputMsg) await page.waitForTimeout(20000)
      await page.waitForTimeout(1000)
      isInputMsg = await inputMsg(page, ctD.msg, cr, ctD.displayName)
      const postBtn = await getXPathValid(page, [
        '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[3]/form/div/div/div[1]/div/div[4]/div[2]/div[2]/div[1]',
        '//html/body/div[1]/div/div/div[1]/div/div[5]/div/div/div[3]/form/div/div/div[1]/div/div[4]/div[2]/div[2]/div[1]',
      ])
      if (postBtn) await page.click(postBtn)
      await page.waitForTimeout(10000)
      resolve(ctD.dir)
    } catch (error) {
      console.log('error :>> ', error)
      reject(ctD.dir)
    }
  })
}
const facebookPostToGroup = async (page, contentData) => {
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
        const postBtn = await getXPathValid(page, [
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
          await getXPathValid(page, [
            '//html/body/div[1]/div/div[1]/div/div[4]/div/div/div[1]/div/div[2]/div/div/div/div/div[1]/form/div/div[1]/div/div/div/div[2]/div[1]/div[1]/div[1]/div[1]/div/div/div[1]',
            '//html/body/div[1]/div/div[1]/div/div[4]/div/div/div[1]/div/div[2]/div/div/div/div/div[1]/form/div/div[1]/div/div/div[1]/div/div[2]/div[1]/div[1]/div[1]/div[1]/div/div/div/div/div[2]/div',
          ]),
        )
        await inputMsg.type(contentData.msg)
        await page.waitForTimeout(5000)
        console.log('Begin FileImgInputBtn')
        const fileImgInputBtn = await getXPathValid(page, [
          "//div[@role = 'button' and (@aria-label='รูปภาพ/วิดีโอ')]",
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

        const updatedPaths = contentData.files.map(
          (path) => `${rootDir}${path}`,
        )
        await fileChooser.setFiles(updatedPaths)
        await page.waitForTimeout(5000)
        await page.click(
          await getXPathValid(page, [
            "//div[@role = 'button' and  (@aria-label='โพสต์' or @aria-label='post')]",
          ]),
        )
        await page.waitForTimeout(2000)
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
const facebookPostToGroupTank = async (page, contentData) => {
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
        const postBtn = await getXPathValid(page, [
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
          await getXPathValid(page, [
            '//html/body/div[1]/div/div[1]/div/div[4]/div/div/div[1]/div/div[2]/div/div/div/div/div[1]/form/div/div[1]/div/div/div/div[2]/div[1]/div[1]/div[1]/div[1]/div/div/div[1]',
            '//html/body/div[1]/div/div[1]/div/div[4]/div/div/div[1]/div/div[2]/div/div/div/div/div[1]/form/div/div[1]/div/div/div[1]/div/div[2]/div[1]/div[1]/div[1]/div[1]/div/div/div/div/div[2]/div',
          ]),
        )
        await inputMsg.type(contentData.msg)
        await page.waitForTimeout(5000)
        console.log('Begin FileImgInputBtn')
        const fileImgInputBtn = await getXPathValid(page, [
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

        const updatedPaths = contentData.files.map(
          (path) => `${rootDirTank}${path}`,
        )
        await fileChooser.setFiles(updatedPaths)
        await page.waitForTimeout(5000)
        await page.click(
          await getXPathValid(page, [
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
const facebookPostAccount = async (page, contentData) => {
  return new Promise(async (resolve) => {
    const contentType = contentData?.contentType
    try {
      console.log('contentType :>> ', contentType)
      if (contentType === 'img' || contentType === 'album') {
        await page.reload()
        await page.waitForTimeout(2000)
        const postBtn = await getXPathValid(page, [
          '//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div[2]/div/div/div/div[2]/div/div[2]/div/div/div/div[2]/div[2]',
        ])
        if (!postBtn) resolve()
        await page.click(postBtn)
        await page.waitForTimeout(5000)
        const inputMsg = await page.locator(
          await getXPathValid(page, [
            '//html/body/div[1]/div/div[1]/div/div[4]/div/div/div[1]/div/div[2]/div/div/div/form/div/div[1]/div/div/div/div[2]/div[1]/div[1]/div[1]/div/div/div[1]',
          ]),
        )
        await inputMsg.type(contentData.msg)
        await page.waitForTimeout(5000)
        console.log('Begin FileImgInputBtn')
        const fileImgInputBtn = await getXPathValid(page, [
          '//html/body/div[1]/div/div[1]/div/div[4]/div/div/div[1]/div/div[2]/div/div/div/form/div/div[1]/div/div/div/div[2]/div[1]/div[2]/div/div[1]/div/div[1]/div',
          '//html/body/div[1]/div/div[1]/div/div[4]/div/div/div[1]/div/div[2]/div/div/div/form/div/div[1]/div/div/div/div[2]/div[1]/div[2]/div/div[1]/div/div/div',
        ])
        await page.waitForTimeout(2000)
        const [fileChooser] = await Promise.all([
          page.waitForEvent('filechooser'),
          page.locator(fileImgInputBtn).click(),
        ])

        const updatedPaths = contentData.files.map(
          (path) => `${rootDir}${path}`,
        )
        await fileChooser.setFiles(updatedPaths)
        console.log('End FileImgInputBtn')
        await page.waitForTimeout(5000)
        const _postBtnXpath = await getXPathValid(page, [
          "//div[@role = 'button' and  (@aria-label='โพสต์' or @aria-label='Post')]",
        ])
        const nextBtnXpath = await getXPathValid(page, [
          '//html/body/div[1]/div/div[1]/div/div[4]/div/div/div[1]/div/div[2]/div/div/div/form/div/div[1]/div/div/div/div[3]/div[3]/div/div',
        ])
        if (_postBtnXpath) {
          await page.click(_postBtnXpath)
          await page.waitForTimeout(2000)
          resolve(contentData.dir)
        } else {
          if (nextBtnXpath) await page.click(nextBtnXpath)
          await page.waitForTimeout(5000)
          const postBtnXpath = await getXPathValid(page, [
            "//div[@role = 'button' and  (@aria-label='โพสต์' or @aria-label='Post')]",
          ])
          if (postBtnXpath) await page.click(postBtnXpath)
          await page.waitForTimeout(2000)
          resolve(contentData.dir)
        }
      } else if (contentType === 'reel') {
        const postReelsBtnXpath = await getXPathValid(page, [
          '//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div[2]/div/div/div/div[2]/div/div[2]/div/div/div/div[2]/div[3]',
        ])
        if (postReelsBtnXpath) await page.click(postReelsBtnXpath)
        await page.waitForTimeout(3000)
        const [fileChooser] = await Promise.all([
          page.waitForEvent('filechooser'),
          page
            .locator(
              await getXPathValid(page, [
                '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[3]/form/div/div/div[1]/div/div[3]/div[1]/div[2]/div/div/div[1]/div/div',
                '//html/body/div[1]/div/div/div[1]/div/div[5]/div/div/div[3]/form/div/div/div[1]/div/div[3]/div[1]/div[2]/div/div/div[1]/div/div',
              ]),
            )
            .click(),
        ])
        const updatedPaths = contentData.files.map(
          (path) => `${rootDir}${path}`,
        )
        await fileChooser.setFiles(updatedPaths)
        await page.waitForTimeout(10000)
        await page.click(
          await getXPathValid(page, [
            '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[3]/form/div/div/div[1]/div/div[4]/div[2]/div/div',
            ,
          ]),
        )
        console.log('Msg :>> ', contentData.msg)
        const inputMsgXpath = await getXPathValid(page, [
          '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[3]/form/div/div/div[1]/div/div[3]/div[1]/div[2]/div/div/div/div/div[1]/div[1]/div[2]/div/div[1]/div[1]',
        ])
        console.log('inputMsgXpath :>> ', inputMsgXpath)
        await page.waitForTimeout(10000)
        if (inputMsgXpath) {
          await page.waitForTimeout(5000)
          await page.click(inputMsgXpath)
          const inputMsg = await page.locator(inputMsgXpath)
          await inputMsg.type(contentData.msg)
        }
        await page.waitForTimeout(10000)
        await page.click(
          await getXPathValid(page, [
            '//html/body/div[1]/div/div[1]/div/div[5]/div/div/div[3]/form/div/div/div[1]/div/div[4]/div[2]/div[2]/div[1]',
          ]),
        )
        await page.waitForTimeout(10000)
        resolve(contentData.dir)
      } else {
        resolve()
      }
    } catch (error) {
      console.log('error :>> ', error)
      resolve(error)
    }
  })
}
const addFriendFunc = (page) => {
  return new Promise(async (resolve, reject) => {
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
const requestFriend = async (page, maxCountReactAddFriend) => {
  return new Promise(async (resolve) => {
    try {
      await page.goto('https://web.facebook.com/friends/suggestions')
      await page.waitForLoadState('load')
      let continueLoop = true
      let index = 0
      let countReact = 0
      while (continueLoop) {
        await page.waitForTimeout(1500)
        await page.evaluate(() => {
          window.scrollBy({ top: 250, left: 0, behavior: 'smooth' })
        })
        const isAddFriend = await addFriendFunc(page)
        if (isAddFriend) countReact++
        index++
        if (index == 10 || countReact == maxCountReactAddFriend) {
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

module.exports = {
  delay,
  getXPathValid,
  getRandomArr,
  login,
  getReelContentData,
  getContentData,
  getContentDataByQuery,
  autoLike,
  shareContent,
  facebookPostReel,
  facebookPostToGroup,
  facebookPostToGroupTank,
  facebookPostAccount,
  requestFriend,
  fetchContent,
}
