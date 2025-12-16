const mongoose = require('mongoose')
const Schema = mongoose.Schema

const twitterAccountSchema = new Schema(
  {
    userName: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    fullName: { type: String, required: true },
    authToken: String,
    gender: String,
    age: String,
    birthDeath: Date,
    tel: String,
    group: String,
    status: String,
    isInvalid: { type: Boolean, default: false },
  },
  {
    timestamps: {
      createdAt: 'createdAt',
      updatedAt: 'updatedAt',
    },
  },
)

const TwitterAccountModel = mongoose.model('TwitterAccount', twitterAccountSchema)

module.exports = TwitterAccountModel
