import Service from '@utils/Service'
const { prepareData } = Service()
class FacebookPageService {
  getFacebookPage(token) {
    return new Promise(async (resolve, reject) => {
      await fetch(`${process.env.REACT_APP_BACKEND_URL}api/v1/facebookPage`, {
        method: 'GET',
        headers: {
          token: token,
        },
      })
        .then((data) => resolve(prepareData(data)))
        .catch((err) => reject(err))
    })
  }

  createFacebookPage(token, data) {
    return new Promise(async (resolve, reject) => {
      console.log('data', data)
      await fetch(`${process.env.REACT_APP_BACKEND_URL}api/v1/facebookPage`, {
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

  editFacebookPage(token, data) {
    let groups = []
    groups = data?.facebookGroups?.toString().split(',')
    return new Promise(async (resolve, reject) => {
      console.log('data', data)
      await fetch(
        `${process.env.REACT_APP_BACKEND_URL}api/v1/facebookPage/${data._id}`,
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

  getFacebookPageData(token, page) {
    return new Promise(async (resolve, reject) => {
      await fetch(
        `${process.env.REACT_APP_BACKEND_URL}api/v1/facebookPageData/page/${page}`,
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

  editFacebookPageData(token, id, data) {
    return new Promise(async (resolve, reject) => {
      await fetch(
        `${process.env.REACT_APP_BACKEND_URL}api/v1/facebookPageData/${id}`,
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

  addFacebookPageData(token, data) {
    return new Promise(async (resolve, reject) => {
      const linkArr = data.links.split('\n')
      data.links = linkArr
      await fetch(
        `${process.env.REACT_APP_BACKEND_URL}api/v1/facebookPageData/link`,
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

  getSummaryFacebookPageData(token, data) {
    return new Promise(async (resolve, reject) => {
      await fetch(
        `${process.env.REACT_APP_BACKEND_URL}api/v1/facebookPageData/summary`,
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

  deleteAccount(token, id) {
    return new Promise(async (resolve, reject) => {
      await fetch(
        `${process.env.REACT_APP_BACKEND_URL}api/v1/facebookPageData/${id}`,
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

  replyComment(token, id) {
    return new Promise(async (resolve, reject) => {
      await fetch(
        `${process.env.REACT_APP_BACKEND_URL}api/v1/facebookPage/${id}/replyComment`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            token: token,
          },
          body: JSON.stringify({}),
        },
      )
        .then((data) => resolve(data.json()))
        .catch((err) => reject(err))
    })
  }
  openBusiness(token, id) {
    return new Promise(async (resolve, reject) => {
      await fetch(
        `${process.env.REACT_APP_BACKEND_URL}api/v1/facebookPage/${id}/business`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            token: token,
          },
          body: JSON.stringify({}),
        },
      )
        .then((data) => resolve(data.json()))
        .catch((err) => reject(err))
    })
  }
}

export default FacebookPageService
