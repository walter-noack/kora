import mongoose from 'mongoose'

const accountSchema = new mongoose.Schema({
  igUserId: { type: String, required: true, unique: true },
  username: String,
  accessToken: { type: String, required: true },
  tokenExpiresAt: Date,
  activa: { type: Boolean, default: true },
}, { timestamps: true })

export const Account = mongoose.model('Account', accountSchema)
