import axios from 'axios'
import Service from '@utils/Service'
const { prepareData } = Service()
class TikTokService {
  getAccounts(token) {
    return new Promise(async (resolve, reject) => {
      await fetch(
        `${process.env.REACT_APP_BACKEND_URL}api/v1/tiktok/accounts`,
        {
          method: 'GET',
          headers: {
            token: token,
          },
        },
      )
        .then((data) => resolve(prepareData(data)))
        .catch((err) => reject(err))
    })
  }
}

export default TikTokService
