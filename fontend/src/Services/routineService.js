import Service from '@utils/Service'
const { prepareData } = Service()
class RoutineService {
  listRoutine(token) {
    return new Promise(async (resolve, reject) => {
      await fetch(`${process.env.REACT_APP_BACKEND_URL}api/v1/routine`, {
        method: 'GET',
        headers: {
          token: token,
        },
      })
        .then((data) => resolve(prepareData(data)))
        .catch((err) => reject(err))
    })
  }
  createRoutine(token, data) {
    return new Promise(async (resolve, reject) => {
      console.log('data', data)
      await fetch(`${process.env.REACT_APP_BACKEND_URL}api/v1/routine`, {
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
  editRoutine(token, id, data) {
    return new Promise(async (resolve, reject) => {
      console.log('data', data)
      await fetch(`${process.env.REACT_APP_BACKEND_URL}api/v1/routine/${id}`, {
        method: 'PATCH',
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
  deleteRoutine(token, id) {
    return new Promise(async (resolve, reject) => {
      await fetch(`${process.env.REACT_APP_BACKEND_URL}api/v1/routine/${id}`, {
        method: 'DELETE',
        headers: {
          token: token,
        },
      })
        .then((data) => resolve(data.json()))
        .catch((err) => reject(err))
    })
  }
  executeRoutine(token, id) {
    return new Promise(async (resolve, reject) => {
      await fetch(
        `${process.env.REACT_APP_BACKEND_URL}api/v1/routine/${id}/execute`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            token: token,
          },
          body: JSON.stringify({ data: '' }),
        },
      )
        .then((data) => resolve(data))
        .catch((err) => reject(err))
    })
  }
}

export default RoutineService
