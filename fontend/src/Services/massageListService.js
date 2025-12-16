import Service from '@utils/Service'
const { prepareData } = Service()
class MassageListService {
  listMassage(token) {
    return new Promise(async (resolve, reject) => {
      await fetch(`${process.env.REACT_APP_BACKEND_URL}api/v1/massageList`, {
        method: 'GET',
        headers: {
          token: token,
        },
      })
        .then((data) => resolve(prepareData(data)))
        .catch((err) => reject(err))
    })
  }
  createMassageList(token, data) {
    return new Promise(async (resolve, reject) => {
      console.log('data', data)
      await fetch(`${process.env.REACT_APP_BACKEND_URL}api/v1/massageList`, {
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
  editMassageList(token, id, data) {
    return new Promise(async (resolve, reject) => {
      console.log('data', data)
      await fetch(
        `${process.env.REACT_APP_BACKEND_URL}api/v1/massageList/${id}`,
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
  deleteMassageList(token, id) {
    return new Promise(async (resolve, reject) => {
      await fetch(
        `${process.env.REACT_APP_BACKEND_URL}api/v1/massageList/${id}`,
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
}

export default MassageListService
