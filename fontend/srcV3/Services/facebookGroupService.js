import Service from '@utils/Service'
const { prepareData } = Service()
class FacebookGroupService {
  listGroup(token) {
    return new Promise(async (resolve, reject) => {
      await fetch(`${process.env.REACT_APP_BACKEND_URL}api/v1/facebookGroup`, {
        method: 'GET',
        headers: {
          token: token,
        },
      })
        .then((data) => resolve(prepareData(data)))
        .catch((err) => reject(err))
    })
  }
  getGroupByType(token, type) {
    return new Promise(async (resolve, reject) => {
      await fetch(
        `${process.env.REACT_APP_BACKEND_URL}api/v1/facebookGroup/${type}/all`,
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
  createFacebookGroup(token, data) {
    return new Promise(async (resolve, reject) => {
      console.log('data', data)
      await fetch(`${process.env.REACT_APP_BACKEND_URL}api/v1/facebookGroup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          token: token,
        },
        body: JSON.stringify({ ...data }),
      })
        .then((data) => resolve(data.json()))
        .catch((err) => reject(err))
    })
  }
  editFacebookGroup(token, id, data) {
    return new Promise(async (resolve, reject) => {
      console.log('data', data)
      await fetch(
        `${process.env.REACT_APP_BACKEND_URL}api/v1/facebookGroup/${id}`,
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
  deleteFacebookGroup(token, id) {
    return new Promise(async (resolve, reject) => {
      await fetch(
        `${process.env.REACT_APP_BACKEND_URL}api/v1/facebookGroup/${id}`,
        {
          method: 'DELETE',
          headers: {
            token: token,
          },
        },
      )
        .then((data) => resolve(data.json()))
        .catch((err) => reject(err))
    })
  }
  autoJoinGroup(token, data) {
    return new Promise(async (resolve, reject) => {
      console.log('data', data)
      await fetch(
        `${process.env.REACT_APP_BACKEND_URL}api/v1/facebookGroup/autoJoinGroup`,
        {
          method: 'POST',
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

export default FacebookGroupService
