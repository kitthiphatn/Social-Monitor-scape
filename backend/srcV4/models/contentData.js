const mongoose = require('mongoose')
const Schema = mongoose.Schema

const contentDataSchema = new Schema(
  {
    name: String,
    msg: String,
    hashtag: String,
    dir: String,
    files: [String],
    shortVideo: [String],
    orgContent: [String],
    contentType: String, // img, video, album
    duration: Number,
    type: String, // ตลก, วัยรุ่นเทสดี, วัยรุ่นไทยบ้าน, สาระ, สปอยหนัง
    tags: [String],
    targetDetail: String,
    targetGen: { type: String, default: 'ALL' },
    source: String,
    detail: { type: String },
    previous: String, // public/2024/07/14/1720926194663
    next: String, // public/2024/07/14/1720926194663
    pagePost: [],
    isReuse: { type: Boolean, default: true },
  },
  {
    timestamps: {
      createdAt: 'createdAt',
      updatedAt: 'updatedAt',
    },
  },
)

const ContentDataModel = mongoose.model('contentData', contentDataSchema)

module.exports = ContentDataModel
