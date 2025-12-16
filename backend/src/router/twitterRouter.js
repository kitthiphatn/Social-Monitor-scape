const router = require('express').Router()
const TwitterAccountController = require('@controllers/TwitterAccountController')

router.get('/accounts', async (req, res) => {
  const data = await TwitterAccountController.getAccounts(req, res)
  res.status(200).json(data)
})
router.post('/accounts/create', async (req, res) => {
  const data = await TwitterAccountController.createAccount(req, res)
  res.status(200).json(data)
})
router.patch('/accounts/:id', async (req, res) => {
  const data = await TwitterAccountController.updateAccount(req, res)
  res.status(200).json(data)
})

module.exports = router
