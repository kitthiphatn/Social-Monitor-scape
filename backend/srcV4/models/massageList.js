const mongoose = require('mongoose')
const Schema = mongoose.Schema

const massageListSchema = new Schema(
  {
    name: String,
    type: String, //thrrma, past
    massageType: String, //post, comment
    data: String,
  },
  {
    timestamps: {
      createdAt: 'createdAt',
      updatedAt: 'updatedAt',
    },
  },
)

const massageListModel = mongoose.model('massageList', massageListSchema)

module.exports = massageListModel
