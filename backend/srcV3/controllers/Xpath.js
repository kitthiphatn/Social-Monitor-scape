module.exports = {
  reelCommentBtn:
    "//div[@role = 'button' and (@aria-label='Comment' or @aria-label='แสดงความคิดเห็น')]",
  reelCommentBlankArea:
    '//html/body/div[1]/div/div[1]/div/div[3]/div/div/div[1]/div[1]/div/div/div[1]/div/div/div/div/div[2]/div/div[1]/div/div[1]/div/div[2]/span',
  postBlankArea:
    '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/div[1]/div/div[1]/div[1]/div/div/div/div/div/div/div[1]/div[1]/div/div/div/div/div[2]/div/div/div/div/div[1]/div[2]/div[2]/div[2]/div[3]/div/div/div[1]/div/div[2]/div',
  likeBtn:
    "//div[@role = 'button' and (@aria-label='ถูกใจ' or @aria-label='Like')]",
  likeTextBtn:
    "xpath=//*[contains(text(), 'ถูกใจ') or contains(text(), 'Like')]",
  loveActionBtn:
    "//div[@role = 'button' and (@aria-label='รักเลย' or @aria-label='Love')]",
  careActionBtn:
    "//div[@role = 'button' and (@aria-label='ห่วงใย' or @aria-label='Care')]",
  replyCommentBtn:
    "xpath=//*[contains(text(), 'ตอบกลับ') or contains(text(), 'Reply')]",
  replyCommentDiv:
    "//div[@role = 'textbox' and (@aria-label='ตอบกลับในชื่อ xxxx' or @aria-label='Love')]",
  uiScrollableAreaBodyDiv:
    '//html/body/div[1]/div/div[1]/div/div[2]/div/div/div[1]/div[1]/div/div[1]/div[1]/div/div/div/div/div/div/div[1]/div[1]/div/div/div/div/div[2]/div/div/div/div/div[1]/div[2]/div[2]/div[2]/div[3]/div/div/div[1]/div/div[2]/div',
}
