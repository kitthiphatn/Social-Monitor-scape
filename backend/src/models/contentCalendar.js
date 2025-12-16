const mongoose = require('mongoose')
const Schema = mongoose.Schema

const contentCalendarSchema = new Schema(
  {
    name: String,
    targetShortName: String, // target, name
    active: { type: Boolean, default: true },
    contentType: String, // img, video, album, stories
    sourceType: String, // content, cloneContent
    shortName: [String], // if cloneContent use shortName for Pk
    type: String, // ตลก, วัยรุ่นเทสดี, วัยรุ่นไทยบ้าน, สาระ, สปอยหนัง
    tags: [String],
    massageId: String,
    amount: Number,
    beginDate: String, // DD/MM/YYY
  },
  {
    timestamps: {
      createdAt: 'createdAt',
      updatedAt: 'updatedAt',
    },
  },
)

const contentCalendarModel = mongoose.model(
  'contentCalendar',
  contentCalendarSchema,
)

module.exports = contentCalendarModel
