const mongoose = require('mongoose')
const Schema = mongoose.Schema

const engagementBarChartSchema = new Schema(
  {
    pageId: { type: String, required: true, unique: true },
    Name: { type: String, required: true, unique: true },
    PostAndShare: Number,
    Like: Number,
    Comment: Number,
    Share: Number,
    LikeAvg: Number,
    CommentAvg: Number,
    ShareAvg: Number,
    View: Number,
    active: { type: String, default: true },
  },
  {
    timestamps: {
      createdAt: 'createdAt',
      updatedAt: 'updatedAt',
    },
  },
)

const EngagementBarChartModel = mongoose.model(
  'EngagementBarChart',
  engagementBarChartSchema,
)

module.exports = EngagementBarChartModel
