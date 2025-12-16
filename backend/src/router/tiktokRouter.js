const router = require('express').Router()
const TikTokController = require('@controllers/TikTokController')

router.get('/accounts', async (req, res) => {
  const data = await TikTokController.getAccounts(req, res)
  res.status(200).json(data)
})

module.exports = router
