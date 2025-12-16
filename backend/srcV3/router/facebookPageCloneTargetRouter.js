const router = require('express').Router()
const FacebookPageCloneTargetController = require('@controllers/FacebookPageCloneTargetController')

router.post('', async (req, res) => {
  const data = await FacebookPageCloneTargetController.createFacebookPage(
    req,
    res,
  )
  res.status(201).json(data)
})
router.get('', async (req, res) => {
  const data = await FacebookPageCloneTargetController.listFacebookPage(
    req,
    res,
  )
  res.status(201).json(data)
})
router.post('/countContentPage', async (req, res) => {
  const data = await FacebookPageCloneTargetController.countContentPage(
    req,
    res,
  )
  res.status(200).json(data)
})
router.post('/:migratePage', async (req, res) => {
  const data = await FacebookPageCloneTargetController.migratePage(req, res)
  res.status(200).json(data)
})
router.patch('/:id', async (req, res) => {
  const data = await FacebookPageCloneTargetController.update(req, res)
  res.status(200).json(data)
})
router.delete('/:shortName', async (req, res) => {
  const data = await FacebookPageCloneTargetController.delete(req, res)
  res.status(200).json(data)
})
router.get('/:id', async (req, res) => {
  const data = await FacebookPageCloneTargetController.getFacebookPageById(
    req,
    res,
  )
  res.status(201).json(data)
})

module.exports = router
