const router = require('express').Router()
const CloneContentController = require('@controllers/CloneContentController')

router.get('', async (req, res) => {
  const data = await CloneContentController.listContent(req, res)
  res.status(200).json(data)
})
router.get('/:id', async (req, res) => {
  const data = await CloneContentController.getContentById(req, res)
  res.status(200).json(data)
})
router.delete('/:id', async (req, res) => {
  const data = await CloneContentController.delete(req, res)
  res.status(200).json(data)
})
router.patch('', async (req, res) => {
  const data = await CloneContentController.update(req, res)
  res.status(200).json(data)
})
router.get('/:type/list', async (req, res) => {
  const data = await CloneContentController.listContentByType(req, res)
  res.status(200).json(data)
})
router.post('/create/:type', async (req, res) => {
  const data = await CloneContentController.post(req, res)
  res.status(200).json(data)
})
router.get('/scrape/:pageShortName/:amount', async (req, res) => {
  const data = await CloneContentController.scrapeLinkByPageShortName(req, res)
  res.status(200).json(data)
})
router.get('/scrapeAndInit/:pageShortName', async (req, res) => {
  const data = await CloneContentController.scrapeLinkAndInitByPageShortName(
    req,
    res,
  )
  res.status(200).json(data)
})
router.get('/dowloadContent/:type', async (req, res) => {
  const data = await CloneContentController.dowloadContentByType(req, res)
  res.status(200).json(data)
})
router.get('/dowloadContent/:pageShortName/:amount', async (req, res) => {
  const data = await CloneContentController.dowloadContentByShortName(req, res)
  res.status(200).json(data)
})
router.post('/:id/post', async (req, res) => {
  const data = await CloneContentController.postContent(req, res)
  res.status(200).json(data)
})
router.post('/facebook/post/schedule', async (req, res) => {
  const data = await CloneContentController.postContentSchedule(req, res)
  res.status(200).json(data)
})
router.post('/migrate/:pageShortName', async (req, res) => {
  const data = await CloneContentController.migrateContentByShortName(req, res)
  res.status(200).json(data)
})
router.patch('/deleteContentError/:pageShortName', async (req, res) => {
  const data = await CloneContentController.deleteContentErrorByShortName(
    req,
    res,
  )
  res.status(200).json(data)
})

module.exports = router
