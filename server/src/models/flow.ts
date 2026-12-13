import mongoose from 'mongoose'

const flowSchema = new mongoose.Schema({
  accountId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'Account' },
  nombre: { type: String, required: true },
  activo: { type: Boolean, default: false },
  trigger: { type: mongoose.Schema.Types.Mixed, required: true },
  nodes: [mongoose.Schema.Types.Mixed],
  edges: [mongoose.Schema.Types.Mixed],
}, { timestamps: true })

export const Flow = mongoose.model('Flow', flowSchema)
