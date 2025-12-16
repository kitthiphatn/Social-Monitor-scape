const router = require('express').Router()
const ContentCalendarController = require('@controllers/ContentCalendarController')

router.get('', async (req, res) => {
  const data = await ContentCalendarController.getAll(req, res)
  res.status(200).json(data)
})
router.post('', async (req, res) => {
  const data = await ContentCalendarController.create(req, res)
  res.status(201).json(data)
})
router.patch('/:id', async (req, res) => {
  const data = await ContentCalendarController.update(req, res)
  res.status(200).json(data)
})
router.delete('/:id', async (req, res) => {
  const data = await ContentCalendarController.delete(req, res)
  res.status(200).json(data)
})
router.post('/:id/execute', async (req, res) => {
  const data = await ContentCalendarController.execute(req, res)
  res.status(200).json(data)
})

module.exports = router
