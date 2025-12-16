import axios from 'axios'
import Service from '@utils/Service'
const { prepareData } = Service()
class ContentService {
  listContent(token) {
    return new Promise(async (resolve, reject) => {
      await fetch(`${process.env.REACT_APP_BACKEND_URL}api/v1/content`, {
        method: 'GET',
        headers: {
          token: token,
        },
      })
        .then((data) => resolve(prepareData(data)))
        .catch((err) => reject(err))
    })
  }

  createContent(token, data) {
    console.log('data', data)
    return new Promise(async (resolve, reject) => {
      const request = new FormData()

      for (let i = 0; i < data.files.length; i++) {
        request.append('files', data.files[i])
      }

      request.append('type', data.type)
      request.append('tags', data.tags)
      request.append('msg', data.msg)
      request.append('targetGen', data.targetGen)
      request.append('source', data.source)
      request.append('name', data.name)
      request.append('previous', data.previous)
      request.append('next', data.next)
      axios
        .post(
          `${process.env.REACT_APP_BACKEND_URL}api/v1/content/create/${data.type}`,
          request,
          {
            headers: { token: token },
          },
        )
        .then((res) => {
          resolve(res)
        })
        .catch((err) => {
          reject(err.response.data)
        })
    })
  }

  // editContent(token, id, data) {
  //   return new Promise(async (resolve, reject) => {
  //     const request = new FormData()
  //     console.log('data', data)
  //     if (data.orgContent !== undefined) {
  //       for (let i = 0; i < data.orgContent.length; i++) {
  //         request.append('orgContent', data.orgContent[i])
  //       }
  //     }
  //     if (data.isReuse !== undefined) request.append('isReuse', data.isReuse)
  //     if (data.contentType !== undefined)
  //       request.append('contentType', data.contentType)
  //     if (data.type !== undefined) request.append('type', data.type)
  //     if (data.tags !== undefined) request.append('tags', data.tags)
  //     if (data.msg !== undefined) request.append('msg', data.msg)
  //     if (data.targetGen !== undefined)
  //       request.append('targetGen', data.targetGen)
  //     if (data.source !== undefined) request.append('source', data.source)
  //     if (data.name !== undefined) request.append('name', data.name)
  //     if (data.previous !== undefined) request.append('previous', data.previous)
  //     if (data.next !== undefined) request.append('next', data.next)
  //     if (data.detail !== undefined) request.append('detail', data.detail)
  //     axios
  //       .patch(
  //         `${process.env.REACT_APP_BACKEND_URL}api/v1/content/${id}`,
  //         request,
  //         {
  //           headers: { token: token },
  //         },
  //       )
  //       .then((res) => {
  //         resolve(res)
  //       })
  //       .catch((err) => {
  //         reject(err.response.data)
  //       })
  //   })
  // }
  editContent(token, id, data) {
    console.log('data :>> ', data)
    return new Promise(async (resolve, reject) => {
      await fetch(`${process.env.REACT_APP_BACKEND_URL}api/v1/content/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          token: token,
        },
        body: JSON.stringify({ ...data }),
      })
        .then((res) => resolve(data))
        .catch((err) => reject(err))
    })
  }

  delete(token, id) {
    return new Promise(async (resolve, reject) => {
      await fetch(`${process.env.REACT_APP_BACKEND_URL}api/v1/content/${id}`, {
        method: 'DELETE',
        headers: {
          token: token,
        },
      })
        .then((data) => resolve(data.json()))
        .catch((err) => reject(err))
    })
  }

  postContent(token, dataChange, target) {
    return new Promise(async (resolve, reject) => {
      await fetch(
        `${process.env.REACT_APP_BACKEND_URL}api/v1/content/${dataChange?._id}/post`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            token: token,
          },
          body: JSON.stringify({ target, dir: dataChange.dir }),
        },
      )
        .then((data) => resolve(data))
        .catch((err) => reject(err))
    })
  }

  GetContentDataByPath(token, src) {
    return new Promise(async (resolve, reject) => {
      await fetch(
        `${process.env.REACT_APP_BACKEND_URL}api/v1/content/getContentDataByPath`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            token: token,
          },
          body: JSON.stringify({ src }),
        },
      )
        .then((data) => resolve(data.json()))
        .catch((err) => reject(err))
    })
  }
}

export default ContentService
