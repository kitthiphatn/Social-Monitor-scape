const mongoose = require('mongoose')
const Schema = mongoose.Schema

const facebookPageAccountLikeSchema = new Schema(
  {
    name: { type: String, required: true },
    link: { type: String, required: true, unique: true },
    accounts: [String],
    accountNames: [String],
    likes: Number,
    follower: Number,
    isOwner: { type: Boolean, default: false },
    type: { type: String },
    likeLogs: [{ date: Date, sum: Number }],
    followerLogs: [{ date: Date, sum: Number }],
    detail: String,
    platform: { type: String },
    owner: { type: String, default: 'สามัคคี' },
  },
  {
    timestamps: {
      createdAt: 'createdAt',
      updatedAt: 'updatedAt',
    },
  },
)

const facebookPageAccountLikeModel = mongoose.model(
  'FacebookPageAccountLike',
  facebookPageAccountLikeSchema,
)

module.exports = facebookPageAccountLikeModel
