import mongoose from 'mongoose'

const contactSchema = new mongoose.Schema({
  accountId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'Account' },
  igScopedId: { type: String, required: true },
  username: String,
  tags: [String],
  fields: { type: Map, of: String, default: {} },
  lastMessageAt: Date,
  optOut: { type: Boolean, default: false },
}, { timestamps: true })

contactSchema.index({ accountId: 1, igScopedId: 1 }, { unique: true })

export const Contact = mongoose.model('Contact', contactSchema)
