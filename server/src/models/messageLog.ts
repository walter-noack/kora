import mongoose from 'mongoose'

const messageLogSchema = new mongoose.Schema({
  contactId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'Contact' },
  direccion: { type: String, enum: ['entrante', 'saliente'], required: true },
  texto: String,
  metaId: String,
}, { timestamps: true })

export const MessageLog = mongoose.model('MessageLog', messageLogSchema)
