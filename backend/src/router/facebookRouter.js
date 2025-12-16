const router = require('express').Router()
const FacebookController = require('@controllers/FacebookController')

router.get('/accounts', async (req, res) => {
  const data = await FacebookController.getAccounts(req, res)
  res.status(200).json(data)
})
router.post('/accounts', async (req, res) => {
  const data = await FacebookController.importAccounts(req, res)
  res.status(200).json(data)
})
router.post('/accounts/create', async (req, res) => {
  const data = await FacebookController.createAccount(req, res)
  res.status(200).json(data)
})
router.patch('/accounts/:id', async (req, res) => {
  const data = await FacebookController.updateAccount(req, res)
  res.status(200).json(data)
})
router.delete('/accounts/:id', async (req, res) => {
  const data = await FacebookController.deleteAccount(req, res)
  res.status(200).json(data)
})
router.post('/likePost', async (req, res) => {
  const data = await FacebookController.likePost(req, res)
  res.status(200).json(data)
})
router.post('/scrollLike', async (req, res) => {
  const data = await FacebookController.scrollLike(req, res)
  res.status(200).json(data)
})
router.post('/Comment', async (req, res) => {
  const data = await FacebookController.Comment(req, res)
  res.status(200).json(data)
})
router.post('/likePage', async (req, res) => {
  const data = await FacebookController.likePage(req, res)
  res.status(200).json(data)
})
router.post('/share', async (req, res) => {
  const data = await FacebookController.share(req, res)
  res.status(200).json(data)
})
router.post('/post', async (req, res) => {
  const data = await FacebookController.post(req, res)
  res.status(200).json(data)
})
router.get('/actions', async (req, res) => {
  const data = await FacebookController.getActions(req, res)
  res.status(200).json(data)
})
router.get('/actions/:id', async (req, res) => {
  const data = await FacebookController.getActionById(req, res)
  res.status(200).json(data)
})
router.get('/getXsCookie', async (req, res) => {
  const data = await FacebookController.getXsCookie(req, res)
  res.status(200).json(data)
})
router.get('/clearInvalidAccount', async (req, res) => {
  const data = await FacebookController.clearInvalidAccount(req, res)
  res.status(200).json(data)
})
router.get('/accounts/:id', async (req, res) => {
  const data = await FacebookController.getAccountById(req, res)
  res.status(200).json(data)
})
router.get('/accounts/:id/browser', async (req, res) => {
  const data = await FacebookController.openBrowserById(req, res)
  res.status(200).json(data)
})
router.get('/accounts/:id/getXsCookie', async (req, res) => {
  const data = await FacebookController.getXsCookieById(req, res)
  res.status(200).json(data)
})
router.get('/accounts/:id/scorePlay', async (req, res) => {
  const data = await FacebookController.scorePlayById(req, res)
  res.status(200).json(data)
})
router.get('/accounts/:id/scraperGroup/:type', async (req, res) => {
  const data = await FacebookController.scraperGroupById(req, res)
  res.status(200).json(data)
})

module.exports = router
