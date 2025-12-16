const router = require('express').Router()
const FacebookPageController = require('@controllers/FacebookPageController')

router.get('', async (req, res) => {
  const data = await FacebookPageController.getFacebookPage(req, res)
  res.status(200).json(data)
})

router.post('/:id/replyComment', async (req, res) => {
  const data = await FacebookPageController.replyComment(req, res)
  res.status(200).json(data)
})

router.post('/:id/business', async (req, res) => {
  const data = await FacebookPageController.business(req, res)
  res.status(200).json(data)
})

router.get('/:id', async (req, res) => {
  const data = await FacebookPageController.getFacebookPageById(req, res)
  res.status(200).json(data)
})

router.post('', async (req, res) => {
  const data = await FacebookPageController.createFacebookPage(req, res)
  res.status(201).json(data)
})

router.patch('/:id', async (req, res) => {
  const data = await FacebookPageController.update(req, res)
  res.status(200).json(data)
})

router.delete('/:id', async (req, res) => {
  const data = await FacebookPageController.delete(req, res)
  res.status(200).json(data)
})

router.post('/facebook/randomPost', async (req, res) => {
  const data = await FacebookPageController.randomPost(req, res)
  res.status(200).json(data)
})

module.exports = router
