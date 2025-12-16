const router = require('express').Router()
const FacebookGroupController = require('@controllers/FacebookGroupController')

router.get('', async (req, res) => {
  const data = await FacebookGroupController.getAll(req, res)
  res.status(200).json(data)
})
router.post('', async (req, res) => {
  const data = await FacebookGroupController.create(req, res)
  res.status(201).json(data)
})
router.patch('/migrate', async (req, res) => {
  const data = await FacebookGroupController.migrate(req, res)
  res.status(200).json(data)
})
router.patch('/:type/updatemember', async (req, res) => {
  const data = await FacebookGroupController.updateMember(req, res)
  res.status(200).json(data)
})
router.patch('/:id', async (req, res) => {
  const data = await FacebookGroupController.update(req, res)
  res.status(200).json(data)
})
router.delete('/:id', async (req, res) => {
  const data = await FacebookGroupController.delete(req, res)
  res.status(200).json(data)
})
router.get('/:type/:target', async (req, res) => {
  const data = await FacebookGroupController.getGroupByType(req, res)
  res.status(200).json(data)
})
router.post('/autoJoinGroup', async (req, res) => {
  const data = await FacebookGroupController.autoJoinGroup(req, res)
  res.status(200).json(data)
})

module.exports = router
