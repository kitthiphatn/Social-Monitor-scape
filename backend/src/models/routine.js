const mongoose = require('mongoose')
const Schema = mongoose.Schema

const routineSchema = new Schema(
  {
    name: String,
    group: String, //W, SC
    isLikeActive: Boolean,
    likeLink: String,
    likeAmount: Number,
    isShareActive: Boolean,
    shareLink: String,
    shareMassageId: String,
    isRequestFriendActive: Boolean,
    requestFriendAmount: Number,
    requestFriendLink: String,
    isCommentActive: Boolean,
    commentLink: String,
    massageId: String,
    isCloneActive: Boolean,
    cloneDesId: String,
    cloneDesName: String,
    cloneTarget: String,
  },
  {
    timestamps: {
      createdAt: 'createdAt',
      updatedAt: 'updatedAt',
    },
  },
)

const routineModel = mongoose.model('routine', routineSchema)

module.exports = routineModel
