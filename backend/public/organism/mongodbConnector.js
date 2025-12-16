const { MongoClient } = require('mongodb')

const uri = 'mongodb://127.0.0.1:27017'
let client = new MongoClient(uri)
let database = client.db('sm')

const fetchCloneContentByQuery = async (queryParm) => {
  try {
    return new Promise(async (resolve) => {
      const query = {
        $and: [
          { $or: queryParm },
          {
            $or: [
              { contentType: 'img' },
              { contentType: 'album' },
              { contentType: 'reel' },
            ],
          },
          {
            finished: true,
            isError: false,
            isReuse: true,
          },
        ],
      }
      const collection = database.collection('clonecontentdatas')
      const clonecontentdatas = await collection.find(query).toArray()
      console.log('clonecontentdatas :>> ', clonecontentdatas.length)
      const random = Math.floor(Math.random() * clonecontentdatas.length)
      const content = clonecontentdatas[random]
      resolve(content)
    })
  } catch (error) {
    console.error('Error occurred:', error)
    throw error
  } finally {
  }
}
const fetchReelContentByQuery = async (queryParm) => {
  try {
    return new Promise(async (resolve) => {
      const query = {
        $and: [
          { $or: queryParm },
          {
            $or: [{ contentType: 'reel' }],
          },
          {
            finished: true,
            isError: false,
            isReuse: true,
          },
        ],
      }
      const collection = database.collection('clonecontentdatas')
      const clonecontentdatas = await collection.find(query).toArray()
      console.log('clonecontentdatas :>> ', clonecontentdatas.length)
      const random = Math.floor(Math.random() * clonecontentdatas.length)
      const content = clonecontentdatas[random]
      resolve(content)
    })
  } catch (error) {
    console.error('Error occurred:', error)
    throw error
  } finally {
  }
}

const fetchReelStoryContentByQuery = async (queryParm) => {
  try {
    return new Promise(async (resolve) => {
      const query = {
        $and: [
          { $or: queryParm },
          {
            $or: [{ contentType: 'reel' }],
          },
          {
            // duration: { $lte: 30 },
            // finished: true,
            // isError: false,
            isReuse: true,
          },
        ],
      }
      // const collection = database.collection('clonecontentdatas')
      const collection = database.collection('contentdatas')
      const clonecontentdatas = await collection.find(query).toArray()
      console.log('clonecontentdatas :>> ', clonecontentdatas.length)
      const random = Math.floor(Math.random() * clonecontentdatas.length)
      const content = clonecontentdatas[random]
      resolve(content)
    })
  } catch (error) {
    console.error('Error occurred:', error)
    throw error
  } finally {
  }
}

const fetchCloneContentDataBytype = async (type) => {
  try {
    return new Promise(async (resolve) => {
      const query = {
        $and: [
          { $or: [{ contentType: 'img' }, { contentType: 'album' }] },
          { finished: true, isError: false, type, isReuse: true },
        ],
      }
      const collection = database.collection('clonecontentdatas')
      const clonecontentdatas = await collection.find(query).toArray()
      resolve(clonecontentdatas)
    })
  } catch (error) {
    console.error('Error occurred:', error)
    throw error
  } finally {
  }
}

const fetchCloneContentReelBytype = async (type) => {
  try {
    return new Promise(async (resolve) => {
      const query = {
        $and: [
          { $or: type },
          {
            finished: true,
            isError: false,
            isReuse: true,
            contentType: 'reel',
          },
        ],
      }
      // console.log('query :>> ', query)
      const collection = database.collection('clonecontentdatas')
      const clonecontentdatas = await collection.find(query).toArray()
      resolve(clonecontentdatas)
    })
  } catch (error) {
    console.error('Error occurred:', error)
    throw error
  } finally {
  }
}

const fetchContentDataBytype = async (type) => {
  try {
    return new Promise(async (resolve) => {
      const query = {
        $and: [
          { $or: type },
          { $or: [{ contentType: 'img' }, { contentType: 'album' }] },
          { finished: true, isError: false, isReuse: true },
        ],
      }
      console.log('query :>> ', query)
      const collection = database.collection('clonecontentdatas')
      const contentdatas = await collection.find(query).toArray()
      resolve(contentdatas)
    })
  } catch (error) {
    console.error('Error occurred', error)
    throw error
  } finally {
  }
}

const fetchContentDataByQuery = async (queryParm) => {
  try {
    return new Promise(async (resolve) => {
      const query = {
        $and: [
          { $or: queryParm },
          { finished: true, isError: false, isReuse: true },
        ],
      }
      console.log('query :>> ', query)
      const collection = database.collection('clonecontentdatas')
      const contentdatas = await collection.find(query).toArray()
      resolve(contentdatas)
    })
  } catch (error) {
    console.error('Error occurred', error)
    throw error
  } finally {
  }
}

module.exports = {
  fetchCloneContentByQuery,
  fetchReelContentByQuery,
  fetchReelStoryContentByQuery,
  fetchCloneContentDataBytype,
  fetchCloneContentReelBytype,
  fetchContentDataBytype,
  fetchContentDataByQuery,
}
