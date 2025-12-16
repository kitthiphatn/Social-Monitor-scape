const mongoose = require('mongoose')
const Schema = mongoose.Schema

const cloneContentDataSchema = new Schema(
  {
    dir: String,
    contentType: String, // img, video, album
    pageName: String,
    displayName: String,
    msgTitle: String,
    msg: String,
    firstCommentMsg: String,
    firstCommentMsgOther: String,
    isReuse: { type: Boolean, default: true },
    targetGen: { type: String, default: 'ALL' },
    type: String, //ตลก, วัยรุ่นเทสดี, วัยรุ่นไทยบ้าน, สาระ, สปอยหนัง
    duration: Number,
    tags: [String],
    previous: String, // public/2024/07/14/1720926194663
    next: String, // public/2024/07/14/1720926194663
    link: String,
    like: Number,
    pageShortName: String,
    platform: String,
    hashtag: String,
    active: { type: Boolean, default: false },
    finished: { type: Boolean, default: false },
    isError: { type: Boolean, default: false },
    isRequireRecheck: { type: Boolean, default: false },
    isTypeOrg: { type: Boolean, default: true },
    files: [String],
    cover: String,
    quality: String,
    tier: { type: String, default: 'Low' }, // Height Medium Low
    linkFiles: [String],
    targetDetail: String,
    source: String,
    detail: { type: String },
    pagePost: [],
  },
  {
    timestamps: {
      createdAt: 'createdAt',
      updatedAt: 'updatedAt',
    },
  },
)

const CloneContentDataModel = mongoose.model(
  'cloneContentData',
  cloneContentDataSchema,
)

module.exports = CloneContentDataModel
