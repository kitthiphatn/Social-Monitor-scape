const router = require('express').Router()
const FileController = require('@controllers/FileController')

router.get('/img/token/:token/:type/:dir/:id', async (req, res) => {
  const data = await FileController.getImages(req, res)
  res.sendFile(data, { root: '.' })
})

module.exports = router
