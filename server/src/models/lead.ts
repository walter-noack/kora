import mongoose from 'mongoose'

const historialSchema = new mongoose.Schema(
  { etapa: { type: String, required: true }, fecha: { type: Date, default: Date.now } },
  { _id: false }
)

const leadSchema = new mongoose.Schema(
  {
    igUserId:              { type: String, required: true },
    igUsername:            { type: String },
    cuenta:                { type: String }, // 'mellamowalter' | 'ensustenta'
    servicio:              { type: String }, // 'digital' | 'ambiental'
    palabraClave:          { type: String },
    mediaId:               { type: String },
    mediaPermalink:        { type: String },
    commentId:             { type: String },
    etapa:                 { type: String, enum: ['comento','dm_enviado','respondio','correo_capturado','agendo','pago'], default: 'comento' },
    historialEtapas:       { type: [historialSchema], default: [] },
    pasoFlujo:             { type: Number, default: 0 },
    respuestaCalificadora: { type: String },
    correo:                { type: String },
    optOut:                { type: Boolean, default: false },
    ultimoMensajeEntrante: { type: Date },
  },
  { timestamps: true }
)

leadSchema.index({ igUserId: 1, cuenta: 1, palabraClave: 1 }, { unique: true })

export async function updateLeadEtapa(leadId: string, etapa: string) {
  await Lead.findByIdAndUpdate(leadId, {
    $set: { etapa },
    $push: { historialEtapas: { etapa, fecha: new Date() } },
  })
}

export const Lead = mongoose.model('Lead', leadSchema)
