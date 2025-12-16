const mongoose = require('mongoose')
const Schema = mongoose.Schema

const facebookPageCloneTargetSchema = new Schema(
  {
    name: { type: String, required: true, unique: true },
    shortName: { type: String, required: true, unique: true },
    tier: { type: String, default: 'Low' }, // Height Medium Low
    platform: String,
    isProfile: Boolean,
    isGlobal: Boolean,
    detail: { type: String },
    type: { type: String, required: true },
    targetGen: { type: String, default: 'ALL' },
    link: { type: String, required: true, unique: true },
    active: Boolean,
    isOwner: Boolean,
    accountCloneFacebookId: { type: String },
    contentPost: [],
    countDowload: Number,
    countContent: Number,
  },
  {
    timestamps: {
      createdAt: 'createdAt',
      updatedAt: 'updatedAt',
    },
  },
)

const facebookPageCloneTargetModel = mongoose.model(
  'facebookPageCloneTarget',
  facebookPageCloneTargetSchema,
)

module.exports = facebookPageCloneTargetModel
