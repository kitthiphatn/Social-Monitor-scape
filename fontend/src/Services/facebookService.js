import axios from 'axios'
import Service from '@utils/Service'
const { prepareData } = Service()
class FacebookService {
  getAccounts(token) {
    return new Promise(async (resolve, reject) => {
      await fetch(
        `${process.env.REACT_APP_BACKEND_URL}api/v1/facebook/accounts`,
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

  getAccountById(token, id) {
    return new Promise(async (resolve, reject) => {
      await fetch(
        `${process.env.REACT_APP_BACKEND_URL}api/v1/facebook/accounts/${id}`,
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

  clearInvalidAccount(token) {
    return new Promise(async (resolve, reject) => {
      await fetch(
        `${process.env.REACT_APP_BACKEND_URL}api/v1/facebook/clearInvalidAccount`,
        {
          method: 'GET',
          headers: {
            token: token,
          },
        },
      )
        .then((data) => resolve(data.json()))
        .catch((err) => reject(err))
    })
  }

  createAccount(token, data) {
    return new Promise(async (resolve, reject) => {
      await fetch(
        `${process.env.REACT_APP_BACKEND_URL}api/v1/facebook/accounts/create`,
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

  editAccount(token, id, data) {
    let groups = []
    groups = data?.facebookGroups?.toString().split(',')
    return new Promise(async (resolve, reject) => {
      await fetch(
        `${process.env.REACT_APP_BACKEND_URL}api/v1/facebook/accounts/${id}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            token: token,
          },
          body: JSON.stringify({ ...data, facebookGroups: groups }),
        },
      )
        .then((data) => resolve(data.json()))
        .catch((err) => reject(err))
    })
  }

  deleteAccount(token, id) {
    return new Promise(async (resolve, reject) => {
      await fetch(
        `${process.env.REACT_APP_BACKEND_URL}api/v1/facebook/accounts/${id}`,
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

  LikePost(token, data) {
    return new Promise(async (resolve, reject) => {
      await fetch(
        `${process.env.REACT_APP_BACKEND_URL}api/v1/facebook/likePost`,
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

  ScrollLike(token, data) {
    return new Promise(async (resolve, reject) => {
      await fetch(
        `${process.env.REACT_APP_BACKEND_URL}api/v1/facebook/scrollLike`,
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
  Comment(token, data) {
    return new Promise(async (resolve, reject) => {
      await fetch(
        `${process.env.REACT_APP_BACKEND_URL}api/v1/facebook/Comment`,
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
  LikePostPage(token, data) {
    return new Promise(async (resolve, reject) => {
      await fetch(
        `${process.env.REACT_APP_BACKEND_URL}api/v1/facebook/likePostPage`,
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

  LikePage(token, data) {
    return new Promise(async (resolve, reject) => {
      await fetch(
        `${process.env.REACT_APP_BACKEND_URL}api/v1/facebook/LikePage`,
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

  Share(token, data) {
    return new Promise(async (resolve, reject) => {
      await fetch(`${process.env.REACT_APP_BACKEND_URL}api/v1/facebook/share`, {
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

  Post(token, data) {
    console.log('data', data)
    return new Promise(async (resolve, reject) => {
      const request = new FormData()

      for (let i = 0; i < data.files.length; i++) {
        request.append('files', data.files[i])
      }

      request.append('msg', data.msg)
      request.append('group', data.group)
      axios
        .post(
          `${process.env.REACT_APP_BACKEND_URL}api/v1/facebook/post`,
          request,
          { headers: { token: token } },
        )
        .then((res) => {
          resolve(res)
        })
        .catch((err) => {
          reject(err.response.data)
        })
    })
  }

  getActions(token, amount) {
    return new Promise(async (resolve, reject) => {
      await fetch(
        `${process.env.REACT_APP_BACKEND_URL}api/v1/facebook/actions`,
        {
          method: 'GET',
          headers: {
            token: token,
            amount,
          },
        },
      )
        .then((data) => resolve(data.json()))
        .catch((err) => reject(err))
    })
  }
  getActionById(token, id) {
    return new Promise(async (resolve, reject) => {
      await fetch(
        `${process.env.REACT_APP_BACKEND_URL}api/v1/facebook/actions/${id}`,
        {
          method: 'GET',
          headers: {
            token: token,
          },
        },
      )
        .then((data) => resolve(data.json()))
        .catch((err) => reject(err))
    })
  }
  openBrowserById(token, id) {
    return new Promise(async (resolve, reject) => {
      await fetch(
        `${process.env.REACT_APP_BACKEND_URL}api/v1/facebook/accounts/${id}/browser`,
        {
          method: 'GET',
          headers: {
            token: token,
          },
        },
      )
        .then((data) => resolve(data.json()))
        .catch((err) => reject(err))
    })
  }
  scorePlayById(token, id) {
    return new Promise(async (resolve, reject) => {
      await fetch(
        `${process.env.REACT_APP_BACKEND_URL}api/v1/facebook/accounts/${id}/scorePlay`,
        {
          method: 'GET',
          headers: {
            token: token,
          },
        },
      )
        .then((data) => resolve(data.json()))
        .catch((err) => reject(err))
    })
  }
  getXsCookieById(token, id) {
    return new Promise(async (resolve, reject) => {
      await fetch(
        `${process.env.REACT_APP_BACKEND_URL}api/v1/facebook/accounts/${id}/getXsCookie`,
        {
          method: 'GET',
          headers: {
            token: token,
          },
        },
      )
        .then((data) => resolve(data.json()))
        .catch((err) => reject(err))
    })
  }
  scraperGroupById(token, id) {
    return new Promise(async (resolve, reject) => {
      await fetch(
        `${process.env.REACT_APP_BACKEND_URL}api/v1/facebook/accounts/${id}/scraperGroup`,
        {
          method: 'GET',
          headers: {
            token: token,
          },
        },
      )
        .then((data) => resolve(data.json()))
        .catch((err) => reject(err))
    })
  }
}

export default FacebookService
