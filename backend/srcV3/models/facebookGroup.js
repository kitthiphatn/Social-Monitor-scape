const mongoose = require('mongoose')
const Schema = mongoose.Schema

const facebookGroupSchema = new Schema(
  {
    name: { type: String, required: true, unique: true },
    shortName: { type: String, required: true, unique: true },
    tier: { type: String, default: 'Medium' }, //Height, Medium, Low
    member: Number,
    platform: { type: String, default: 'Facebook' },
    isGlobal: Boolean,
    detail: String,
    type: { type: String, required: true },
    targetGen: { type: String, defalt: 'ALL' },
    link: { type: String, required: true, unique: true },
    active: { type: Boolean, default: true },
    isOwner: { type: Boolean, default: false },
  },
  {
    timestamps: {
      createdAt: 'createdAt',
      updatedAt: 'updatedAt',
    },
  },
)

const facebookGroupModel = mongoose.model('facebookGroup', facebookGroupSchema)

module.exports = facebookGroupModel
