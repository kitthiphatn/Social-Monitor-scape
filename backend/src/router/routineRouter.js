const router = require('express').Router()
const RoutineController = require('@controllers/RoutineController')

router.get('', async (req, res) => {
  const data = await RoutineController.getAll(req, res)
  res.status(200).json(data)
})
router.post('', async (req, res) => {
  const data = await RoutineController.create(req, res)
  res.status(201).json(data)
})
router.patch('/:id', async (req, res) => {
  const data = await RoutineController.update(req, res)
  res.status(200).json(data)
})
router.delete('/:id', async (req, res) => {
  const data = await RoutineController.delete(req, res)
  res.status(200).json(data)
})
router.post('/:id/execute', async (req, res) => {
  const data = await RoutineController.execute(req, res)
  res.status(200).json(data)
})

module.exports = router
