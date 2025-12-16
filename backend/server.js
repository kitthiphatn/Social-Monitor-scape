const express = require('express')
const cors = require('cors')
require('module-alias/register')
const https = require('https')
const http = require('http')
const fs = require('fs')
const bodyParser = require('body-parser')
require('dotenv').config()
const mongoose = require('mongoose')
global.TextEncoder = require('util').TextEncoder

const app = express()
const router = express.Router()
mongoose
  .connect(`${process.env.DB}`, { useNewUrlParser: true })
  .then(() => {
    console.log('Connected Database.')
  })
  .catch((err) => {
    console.log(err)
  })
console.log('==========================================')
console.log('DB :>> ', process.env.DB)
console.log('executablePath :>> ', process.env.executablePath)
console.log('concurrencyLimit :>> ', process.env.concurrencyLimit)
console.log('==========================================')
app.use(cors())
app.use(bodyParser.json())
app.use(express.static('public'))
app.use(router)
app.use(bodyParser.urlencoded({ extended: false }))
router.use((req, res, next) => {
  console.log(`Request : ${req.method}|${decodeURIComponent(req.originalUrl)}`)
  if (
    !req.headers.token &&
    req.originalUrl !== '/api/v1/users/login' &&
    !req.originalUrl.includes('/api/v1/file/img/token')
  ) {
    res.status(500).json({ message: 'Token not found' })
  } else {
    next()
  }
})
router.use('/api/v1', require('./src/router/index'))

const options = {
  key: fs.readFileSync('./cert/key.pem'),
  cert: fs.readFileSync('./cert/cert.pem'),
}
http.createServer(app).listen(8080)
https.createServer(options, app).listen(443)
