const mongoose = require('mongoose')
const Schema = mongoose.Schema

const facebookPageSchema = new Schema(
  {
    Date: Date,
    Page: Number,
    Follower: Number,
    Like: Number,
    PageIRC: Number,
    FollowerIRC: Number,
    LikeIRC: Number,
    PageDCM: Number,
    FollowerDCM: Number,
    LikeDCM: Number,
    active: Boolean,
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
