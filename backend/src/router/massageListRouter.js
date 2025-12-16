const router = require('express').Router()
const MassageManageController = require('@controllers/MassageManageController')

router.get('', async (req, res) => {
  const data = await MassageManageController.getAll(req, res)
  res.status(200).json(data)
})
router.post('', async (req, res) => {
  const data = await MassageManageController.create(req, res)
  res.status(201).json(data)
})
router.patch('/:id', async (req, res) => {
  const data = await MassageManageController.update(req, res)
  res.status(200).json(data)
})
router.delete('/:id', async (req, res) => {
  const data = await MassageManageController.delete(req, res)
  res.status(200).json(data)
})

module.exports = router
