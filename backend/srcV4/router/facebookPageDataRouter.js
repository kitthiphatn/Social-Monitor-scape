const router = require('express').Router()
const FacebookPageDataController = require('@controllers/FacebookPageDataController')

router.get('', async (req, res) => {
  const data = await FacebookPageDataController.getFacebookPageData(req, res)
  res.status(200).json(data)
})

router.get('/page/:id', async (req, res) => {
  const data = await FacebookPageDataController.getFacebookPageDataByPageId(
    req,
    res,
  )
  res.status(200).json(data)
})

router.get('/:id', async (req, res) => {
  const data = await FacebookPageDataController.getFacebookPageDataById(
    req,
    res,
  )
  res.status(200).json(data)
})

router.post('', async (req, res) => {
  const data = await FacebookPageDataController.createFacebookPageData(req, res)
  res.status(201).json(data)
})

router.patch('/:id', async (req, res) => {
  const data = await FacebookPageDataController.update(req, res)
  res.status(200).json(data)
})

router.delete('/:id', async (req, res) => {
  const data = await FacebookPageDataController.delete(req, res)
  res.status(200).json(data)
})

router.post('/link', async (req, res) => {
  const data = await FacebookPageDataController.getFacebookPageDataByPageLink(
    req,
    res,
  )
  res.status(200).json(data)
})

router.post('/jsonData', async (req, res) => {
  const data = await FacebookPageDataController.getFacebookPageDataByJsonData(
    req,
    res,
  )
  res.status(200).json(data)
})

router.post('/summary', async (req, res) => {
  const data = await FacebookPageDataController.getSummaryFacebookPageData(
    req,
    res,
  )
  res.status(200).json(data)
})

module.exports = router
