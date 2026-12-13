import mongoose from 'mongoose'

const eventSchema = new mongoose.Schema({
  idExterno: { type: String, required: true, unique: true },
  payload: mongoose.Schema.Types.Mixed,
  procesado: { type: Boolean, default: false },
  error: String,
}, { timestamps: true })

export const Event = mongoose.model('Event', eventSchema)
