const mongoose = require('mongoose')
const Schema = mongoose.Schema

const facebookActionSchema = new Schema(
  {
    userId: String,
    type: { type: String, required: true },
    actionKey: String,
    msg: String,
    images: [String],
    group: String,
    link: String,
    accounts: [],
    dirResult: String,
  },
  {
    timestamps: {
      createdAt: 'createdAt',
      updatedAt: 'updatedAt',
    },
  },
)

const FacebookActionModel = mongoose.model(
  'facebookAction',
  facebookActionSchema,
)

module.exports = FacebookActionModel
