const actions = require('./Share')

class ActionHandler {
  getAction(key) {
    return new Promise((resolve, reject) => {
      if (key === '0') {
        const random = Math.floor(Math.random() * 3)
        const found = actions[random]
        resolve(found)
      } else {
        const found = actions.find((e) => e.key == key)
        resolve(found)
      }
    })
  }
}
module.exports = ActionHandler
