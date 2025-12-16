import Service from '@utils/Service'
const { prepareData } = Service()
class FacebookPageLikeService {
  getFacebookPageLike(token) {
    return new Promise(async (resolve, reject) => {
      await fetch(
        `${process.env.REACT_APP_BACKEND_URL}api/v1/facebookPageLike`,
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
  updateFollower(token, owner) {
    return new Promise(async (resolve, reject) => {
      await fetch(
        `${process.env.REACT_APP_BACKEND_URL}api/v1/facebookPageLike/updateFollower/${owner}`,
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
  editFacebookPageLikeData(token, id, data) {
    return new Promise(async (resolve, reject) => {
      await fetch(
        `${process.env.REACT_APP_BACKEND_URL}api/v1/facebookPageLike/${id}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            token: token,
          },
          body: JSON.stringify({ ...data }),
        },
      )
        .then((data) => resolve(data.json()))
        .catch((err) => reject(err))
    })
  }
}

export default FacebookPageLikeService
