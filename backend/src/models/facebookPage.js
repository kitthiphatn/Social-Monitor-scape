const mongoose = require('mongoose')
const Schema = mongoose.Schema

const facebookPageSchema = new Schema(
  {
    name: { type: String, required: true, unique: true },
    shortName: { type: String, required: true, unique: true },
    pageName: { type: String, required: true, unique: true },
    detail: String,
    type: { type: String, required: true },
    link: { type: String, required: true, unique: true },
    active: Boolean,
    autoShare: { type: Boolean, default: false },
    accountOwnerId: String,
    accountShareId: { type: String, required: true },
    type: String,
    contentPost: [],
    facebookGroups: [String],
    facebookGroupObj: [],
    groups: [
      {
        name: String,
        link: String,
        isRequest: Boolean,
      },
    ],
  },
  {
    timestamps: {
      createdAt: 'createdAt',
      updatedAt: 'updatedAt',
    },
  },
)

const FacebookPageModel = mongoose.model('FacebookPage', facebookPageSchema)

module.exports = FacebookPageModel
