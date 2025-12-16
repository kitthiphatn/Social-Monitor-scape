const mongoose = require('mongoose')
const Schema = mongoose.Schema

const userSchema = new Schema(
  {
    userName: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, required: true },
    fullName: { type: String, required: true },
    rankAbbrName: String,
    email: String,
    unit: String,
    isPasswordDefault: { type: Boolean, default: true },
    token: String,
    tokenExpiredAt: Date,
  },
  {
    timestamps: {
      createdAt: 'createdAt',
      updatedAt: 'updatedAt',
    },
  },
)

const UserModel = mongoose.model('User', userSchema)

module.exports = UserModel
