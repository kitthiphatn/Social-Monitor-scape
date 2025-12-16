const ErrorHandler = require('@utils/ErrorHandler')
const errHandler = new ErrorHandler()
const request = require('request')
const url_line_notification = 'https://notify-api.line.me/api/notify'

class JarvisController {
  static async setUp() {
    try {
      request(
        {
          method: 'POST',
          uri: url_line_notification,
          header: {
            'Content-Type': 'multipart/form-data',
          },
          auth: {
            bearer: process.env.LINE_TOKEN,
          },
          form: {
            message: 'Test Message!',
          },
        },
        (err, httpResponse, body) => {
          if (err) {
            console.log(err)
          } else {
            console.log(body)
          }
        },
      )
    } catch (error) {
      return errHandler.sendError(req, res, error)
    }
  }
}

module.exports = JarvisController
