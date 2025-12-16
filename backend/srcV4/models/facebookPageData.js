const mongoose = require('mongoose')
const Schema = mongoose.Schema

const facebookPageDataSchema = new Schema(
  {
    pageId: { type: String, required: true },
    pagenameShare: String,
    category: String,
    title: { type: String, required: true }, // เรื่อง
    detail: { type: String, required: true }, // เนื้อหา
    dimension: String, // มิติ
    type: { type: String, required: true }, // ชนิดข้อมูล
    pageType: String,
    pageShortName: String,
    hashtag: String,
    subject: String, // ประเด็น
    targetGroup: String, // กลุ่มเป้าหมาย
    topic: String, // หัวข้อข่าวสาร
    linkInfo: String,
    linkPost: { type: String, required: true, unique: true },
    linkRef: String,
    date: String,
    like: Number,
    comment: Number,
    share: Number,
    view: Number,
    date: Date,
    ircPlans: String,
    targetType: String,
    MRType: String,
    platform: String, // Facebook
    MType: String, // จัดประเภท
    MTarget: String, // เป้าหมายติดตาม
    MPlatform: String, // ช่องทางติดตาม
    MOwner: String, // ยอดติดตาม
    MDetail: String, // รายละเอียดการติดตาม
    MLink: String,
    MDate: String,
  },
  {
    timestamps: {
      createdAt: 'createdAt',
      updatedAt: 'updatedAt',
    },
  },
)

const FacebookPageDataModel = mongoose.model(
  'FacebookPageData',
  facebookPageDataSchema,
)

module.exports = FacebookPageDataModel
