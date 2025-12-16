const router = require('express').Router()
const UsersController = require('@controllers/UsersController')

router.get('/init', async (req, res) => {
  const data = await UsersController.initUser(req, res)
  res.status(200).json(data)
})

router.get('', async (req, res) => {
  const data = await UsersController.getUsers(req, res)
  res.status(200).json(data)
})

router.get('/:id', async (req, res) => {
  const data = await UsersController.getUsers(req, res)
  res.status(200).json(data)
})

router.post('', async (req, res) => {
  const data = await UsersController.createUser(req, res)
  res.status(201).json(data)
})

router.patch('/:id', async (req, res) => {
  const data = await UsersController.update(req, res)
  res.status(200).json(data)
})

router.delete('/:id', async (req, res) => {
  const data = await UsersController.delete(req, res)
  res.status(200).json(data)
})

router.post('/login', async (req, res) => {
  const data = await UsersController.login(req, res)
  res.status(200).json(data)
})

module.exports = router
