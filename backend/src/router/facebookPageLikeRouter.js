const router = require('express').Router()
const FacebookPageLikeController = require('@controllers/FacebookPageLikeController')

router.get('', async (req, res) => {
  const data = await FacebookPageLikeController.getFacebookPageLike(req, res)
  res.status(200).json(data)
})

router.post('', async (req, res) => {
  const data = await FacebookPageLikeController.createFacebookPageLike(req, res)
  res.status(201).json(data)
})

router.post('/many', async (req, res) => {
  const data = await FacebookPageLikeController.createFacebookPageLikeArray(req, res)
  res.status(201).json(data)
})


router.get('/updateFollower/:owner', async (req, res) => {
  const data = await FacebookPageLikeController.updateFollower(req, res)
  res.status(200).json(data)
})

router.patch('/:id', async (req, res) => {
  const data = await FacebookPageLikeController.update(req, res)
  res.status(200).json(data)
})

module.exports = router
