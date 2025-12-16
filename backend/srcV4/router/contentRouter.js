const router = require('express').Router()
const ContentController = require('@controllers/ContentController')

router.get('', async (req, res) => {
  const data = await ContentController.listContent(req, res)
  res.status(200).json(data)
})
router.patch('/:id', async (req, res) => {
  const data = await ContentController.update(req, res)
  res.status(200).json(data)
})
// router.patch('/:id', async (req, res) => {
//   const data = await ContentController.edit(req, res)
//   res.status(200).json(data)
// })
router.get('/:id', async (req, res) => {
  const data = await ContentController.getContentById(req, res)
  res.status(200).json(data)
})
router.post('/getContentDataByPath', async (req, res) => {
  const data = await ContentController.getContentDataByPath(req, res)
  res.status(200).json(data)
})
router.post('/create/:type', async (req, res) => {
  const data = await ContentController.post(req, res)
  res.status(200).json(data)
})
router.post('/random/post', async (req, res) => {
  const data = await ContentController.randomPostContent(req, res)
  res.status(200).json(data)
})
router.post('/:id/post', async (req, res) => {
  const data = await ContentController.postContent(req, res)
  res.status(200).json(data)
})
router.delete('/:id', async (req, res) => {
  const data = await ContentController.delete(req, res)
  res.status(200).json(data)
})
router.post('/facebook/post/schedule', async (req, res) => {
  const data = await ContentController.postContentSchedule(req, res)
  res.status(200).json(data)
})
router.patch('/:type/updateVideoDuration', async (req, res) => {
  const data = await ContentController.updateVideoDuration(req, res)
  res.status(200).json(data)
})
router.patch('/:type/videoCutting', async (req, res) => {
  const data = await ContentController.updateVideoCutting(req, res)
  res.status(200).json(data)
})

module.exports = router
