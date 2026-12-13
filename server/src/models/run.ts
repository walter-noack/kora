import mongoose from 'mongoose'

const runSchema = new mongoose.Schema({
  flowId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'Flow' },
  contactId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'Contact' },
  nodoActual: { type: String, required: true },
  estado: {
    type: String,
    enum: ['corriendo', 'esperando', 'esperando_respuesta', 'listo', 'error'],
    default: 'corriendo',
  },
  runAt: Date,
  errorMsg: String,
  commentId: String,
  keyword: String,
  leadId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead' },
  waitingForField: String,
  collectValidate: String,
}, { timestamps: true })

export const Run = mongoose.model('Run', runSchema)
