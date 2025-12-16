const router = require('express').Router()
const EngagementBarChartController = require('@controllers/EngagementBarChartController')

router.get('', async (req, res) => {
  const data = await EngagementBarChartController.getEngagementBarChart(
    req,
    res,
  )
  res.status(200).json(data)
})

router.get('/:id', async (req, res) => {
  const data = await EngagementBarChartController.getEngagementBarChartById(
    req,
    res,
  )
  res.status(200).json(data)
})

router.post('', async (req, res) => {
  const data = await EngagementBarChartController.createEngagementBarChart(
    req,
    res,
  )
  res.status(201).json(data)
})

router.patch('/:id', async (req, res) => {
  const data = await EngagementBarChartController.update(req, res)
  res.status(200).json(data)
})

router.delete('/:id', async (req, res) => {
  const data = await EngagementBarChartController.delete(req, res)
  res.status(200).json(data)
})

module.exports = router
