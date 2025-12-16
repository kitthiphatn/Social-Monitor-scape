const mongoose = require('mongoose')
const Schema = mongoose.Schema

const contentListSchema = new Schema(
  {
    name: String,
    type: String, //msg, img
    data: [],
  },
  {
    timestamps: {
      createdAt: 'createdAt',
      updatedAt: 'updatedAt',
    },
  },
)

const contentListModel = mongoose.model('contentList', contentListSchema)

module.exports = contentListModel
