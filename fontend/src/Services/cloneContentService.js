import Service from '@utils/Service'
const { prepareData } = Service()
class CloneContentService {
  listContent(token) {
    return new Promise(async (resolve, reject) => {
      await fetch(`${process.env.REACT_APP_BACKEND_URL}api/v1/cloneContent`, {
        method: 'GET',
        headers: {
          token: token,
        },
      })
        .then((data) => resolve(prepareData(data)))
        .catch((err) => reject(err))
    })
  }
  getContentById(token, id) {
    return new Promise(async (resolve, reject) => {
      await fetch(
        `${process.env.REACT_APP_BACKEND_URL}api/v1/cloneContent/${id}`,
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
  editCloneContent(token, data) {
    console.log('data :>> ', data)
    return new Promise(async (resolve, reject) => {
      await fetch(`${process.env.REACT_APP_BACKEND_URL}api/v1/cloneContent`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          token: token,
        },
        body: JSON.stringify({ ...data }),
      })
        .then((data) => resolve(prepareData(data)))
        .catch((err) => reject(err))
    })
  }
  ScrapeLinkByPageShortName(token, shortName, amount) {
    return new Promise(async (resolve, reject) => {
      await fetch(
        `${process.env.REACT_APP_BACKEND_URL}api/v1/cloneContent/scrape/${shortName}/${amount}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            token: token,
          },
        },
      )
        .then((data) => resolve(data))
        .catch((err) => reject(err))
    })
  }
  DowloadContentShortName(token, shortName, amount) {
    console.log('amount :>> ', amount)
    return new Promise(async (resolve, reject) => {
      await fetch(
        `${process.env.REACT_APP_BACKEND_URL}api/v1/cloneContent/dowloadContent/${shortName}/${amount}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            token: token,
          },
        },
      )
        .then((data) => resolve(data))
        .catch((err) => reject(err))
    })
  }
  postContent(token, dataChange, { target, targetType }) {
    return new Promise(async (resolve, reject) => {
      await fetch(
        `${process.env.REACT_APP_BACKEND_URL}api/v1/cloneContent/${dataChange?._id}/post`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            token: token,
          },
          body: JSON.stringify({
            target,
            targetType,
            dir: dataChange.dir,
            link: dataChange.link,
          }),
        },
      )
        .then((data) => resolve(data))
        .catch((err) => reject(err))
    })
  }
  delete(token, _id) {
    return new Promise(async (resolve, reject) => {
      await fetch(
        `${process.env.REACT_APP_BACKEND_URL}api/v1/cloneContent/${_id}`,
        {
          method: 'DELETE',
          headers: {
            token: token,
          },
        },
      )
        .then((data) => resolve(data))
        .catch((err) => reject(err))
    })
  }
}

export default CloneContentService
