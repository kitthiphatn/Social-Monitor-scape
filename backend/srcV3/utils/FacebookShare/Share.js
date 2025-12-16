module.exports = [
  {
    key: '1',
    value: 'แชร์ตอนนี้เลย (เพื่อน)',
    xPath:
      "xpath=//*[contains(text(), 'แชร์ตอนนี้เลย') or contains(text(), 'Share now')]",
  },
  {
    key: '2',
    value: 'แชร์ไปยังกลุ่ม',
    xPath:
      '//html/body/div[1]/div/div[1]/div/div[3]/div/div/div/div[2]/div/div/div[1]/div[1]/div/div/div/div/div/div[1]/div/div[1]/div',
  },
  {
    key: '3',
    value: 'แชร์ไปยังกลุ่ม',
    xPath:
      '//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[2]/div/div/div[1]/div[1]/div/div/div/div/div/div[1]/div/div/div[5]/div',
    xPathInsertText:
      "//input[@role = 'textbox' and (@aria-label='ค้นหากลุ่ม' or @aria-label='Search for groups')]",
    xPathGroup:
      '//html/body/div[1]/div/div[1]/div/div[4]/div/div/div[1]/div/div[2]/div/div/div/div/div[1]/div[2]/div/div/div[2]/div/div[1]/div/div/div[2]/div/div/div',
    xPathGroupPost:
      '//html/body/div[1]/div/div[1]/div/div[4]/div/div/div[1]/div/div[2]/div/div/div/div/div[2]/form/div/div[1]/div/div/div[1]/div/div[3]/div[3]/div/div',
  },
]
