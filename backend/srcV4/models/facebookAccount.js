const mongoose = require('mongoose')
const Schema = mongoose.Schema

const facebookAccountSchema = new Schema(
  {
    platform: { type: String, required: true, default: 'Facebook' }, // Facebook, TikTok, IG, Pinterest
    userName: { type: String, required: true },
    password: { type: String, required: true },
    fullName: { type: String, required: true },
    facebookId: { type: String, required: true },
    iUser: String,
    owner: String,
    facebookXs: String,
    gender: String,
    age: String,
    birthDeath: Date,
    tel: String,
    recovery: String,
    group: String,
    status: String,
    isInvalid: { type: Boolean, default: false },
    isAutoLike: { type: Boolean, default: false },
    referent: String,
    referent2: String,
    facebookGroups: [String],
    facebookGroupObj: [],
    facebookPages: [String],
    detail: { type: String },
  },
  {
    timestamps: {
      createdAt: 'createdAt',
      updatedAt: 'updatedAt',
    },
  },
)

const FacebookAccountModel = mongoose.model(
  'FacebookAccount',
  facebookAccountSchema,
)

module.exports = FacebookAccountModel

// mongoexport  --db afoc -c facebookaccounts --out facebookaccounts.json
