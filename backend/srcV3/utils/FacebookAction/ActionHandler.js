const actions = require('./Actions')

class ActionHandler {
  getAction(key) {
    return new Promise((resolve, reject) => {
      if (key === '0') {
        const random = parseInt(Math.random() * 10)
        if (random <= 8) {
          //Like 90%
          const found = actions[0]
          resolve(found)
        } else if (random <= 7) {
          //Love 80%
          const found = actions[1]
          resolve(found)
        } else {
          //Care 10%
          const found = actions[2]
          resolve(found)
        }
        // const random = Math.floor(Math.random() * 2)
        // const found = actions[random]
        // resolve(found)
      } else {
        const found = actions.find((e) => e.key == key)
        resolve(found)
      }
    })
  }
}
module.exports = ActionHandler
