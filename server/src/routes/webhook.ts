import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'
import crypto from 'crypto'
import { Event } from '../models/event'
import { Run } from '../models/run'
import { Flow } from '../models/flow'
import { Account } from '../models/account'
import { Contact } from '../models/contact'
import { MessageLog } from '../models/messageLog'
import { Lead, updateLeadEtapa } from '../models/lead'
import { InstagramChannel } from '../channels/instagram'
import { executeFrom } from '../engine/executor'

const OPT_OUT_KEYWORDS = ['stop', 'baja', 'no quiero más mensajes', 'no quiero mas mensajes']

function isOptOut(text: string): boolean {
  const lower = text.toLowerCase().trim()
  return OPT_OUT_KEYWORDS.some(k => lower === k || lower.includes(k))
}

function verifySignature(secret: string, rawBody: Buffer, signature: string): boolean {
  const expected = 'sha256=' + crypto.createHmac('sha256', secret).update(rawBody).digest('hex')
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature))
}

export async function webhookRoutes(app: FastifyInstance) {
  // Verificación inicial del webhook (Meta llama esto una vez al configurar)
  app.get('/webhook', async (req: FastifyRequest, reply: FastifyReply) => {
    const { 'hub.mode': mode, 'hub.verify_token': token, 'hub.challenge': challenge } = req.query as Record<string, string>
    if (mode === 'subscribe' && token === process.env.META_VERIFY_TOKEN) {
      return reply.send(challenge)
    }
    return reply.status(403).send('Forbidden')
  })

  // Recepción de eventos (DMs, comentarios)
  app.post('/webhook', {
    config: { rawBody: true },
  }, async (req: FastifyRequest, reply: FastifyReply) => {
    const signature = (req.headers['x-hub-signature-256'] as string) ?? ''
    const raw = (req as any).rawBody as Buffer

    if (!verifySignature(process.env.META_APP_SECRET!, raw, signature)) {
      return reply.status(401).send('Invalid signature')
    }

    const body = req.body as any
    const entries: any[] = body?.entry ?? []

    for (const entry of entries) {
      // Mensajes (DMs y quick replies)
      for (const msg of entry.messaging ?? []) {
        // Quick reply (usuario tocó botón → reanudar run inmediatamente)
        const qrPayload: string | undefined = msg.message?.quick_reply?.payload
        if (qrPayload?.startsWith('RUN:')) {
          const runId = qrPayload.slice(4)
          const senderId: string = msg.sender?.id
          const run = await Run.findById(runId)
          if (run && run.estado === 'esperando_respuesta') {
            const flow = await Flow.findById(run.flowId)
            const account = await Account.findById((flow as any)?.accountId)
            if (flow && account) {
              await Contact.findByIdAndUpdate(run.contactId, {
                $set: { igScopedId: senderId, lastMessageAt: new Date() },
              })
              const channel = new InstagramChannel(account.accessToken, account.igUserId)
              const edge = (flow.edges as any[]).find((e: any) => e.source === run.nodoActual)
              if (edge) {
                await Run.findByIdAndUpdate(run._id, { $set: { estado: 'corriendo', nodoActual: edge.target }, $unset: { commentId: '' } })
                await executeFrom(run.id, flow, edge.target, channel)
              } else {
                await Run.findByIdAndUpdate(run._id, { estado: 'listo' })
              }
            }
          }
          continue // no guardar como evento pendiente
        }

        // Saltar delivery receipts y otros eventos sin contenido real
        if (!msg.message?.mid && !msg.message?.text) continue

        // DM normal — primero chequear opt-out y collectInput antes de guardar como Event
        const dmMid: string = msg.message?.mid ?? `${entry.id}-${msg.timestamp}`
        const dmText: string = msg.message?.text ?? ''
        const dmSenderId: string = msg.sender?.id ?? ''
        const dmRecipientId: string = msg.recipient?.id ?? ''

        // Deduplicar: si este mid ya fue procesado, saltar
        const dedupResult = await Event.updateOne(
          { idExterno: dmMid },
          { $setOnInsert: { idExterno: dmMid, payload: msg, procesado: true } },
          { upsert: true }
        )
        if (dedupResult.upsertedCount === 0) {
          continue
        }

        // Human takeover: mensaje saliente tuyo (echo) → silenciar bot para ese contacto
        if (msg.message?.is_echo && dmSenderId && dmRecipientId) {
          const account = await Account.findOne({ igUserId: dmSenderId, activa: true })
          if (account) {
            const contact = await Contact.findOne({ accountId: account._id, igScopedId: dmRecipientId })
            if (contact) {
              await Run.updateMany(
                { contactId: contact._id, estado: { $in: ['corriendo', 'esperando', 'esperando_respuesta'] } },
                { $set: { estado: 'listo' } }
              )
            }
          }
          continue
        }

        if (dmSenderId && dmRecipientId && !msg.message?.is_echo) {
          // Opt-out: marcar contacto y cancelar runs
          if (isOptOut(dmText)) {
            const account = await Account.findOne({ igUserId: dmRecipientId, activa: true })
            if (account) {
              const contact = await Contact.findOneAndUpdate(
                { accountId: account._id, igScopedId: dmSenderId },
                { $set: { optOut: true } },
                { new: true }
              )
              if (contact) {
                await Run.updateMany(
                  { contactId: contact._id, estado: { $in: ['corriendo', 'esperando', 'esperando_respuesta'] } },
                  { $set: { estado: 'listo' } }
                )
              }
            }
            continue
          }

          // collectInput: buscar run en esperando_respuesta con waitingForField para este sender
          const account = await Account.findOne({ igUserId: dmRecipientId, activa: true })
          if (account) {
            const contact = await Contact.findOne({ accountId: account._id, igScopedId: dmSenderId })
            if (contact) {
              await Contact.findByIdAndUpdate(contact._id, { $set: { lastMessageAt: new Date() } })
              await MessageLog.create({
                contactId: contact._id,
                direccion: 'entrante',
                texto: dmText,
                metaId: msg.message?.mid,
              }).catch(() => {})

              const run = await Run.findOne({
                contactId: contact._id,
                estado: 'esperando_respuesta',
                waitingForField: { $exists: true, $ne: '' },
              })

              if (run) {
                const flow = await Flow.findById(run.flowId)
                if (flow) {
                  // Validar email si corresponde
                  if ((run as any).collectValidate === 'email') {
                    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dmText.trim())
                    if (!emailOk) {
                      // Encontrar el nodo actual para leer el errorText
                      const node = (flow.nodes as any[]).find((n: any) => n.id === run.nodoActual)
                      const errorText = node?.data?.errorText ?? 'Ese correo no parece válido. ¿Puedes revisarlo?'
                      const ch = new InstagramChannel(account.accessToken, account.igUserId)
                      await ch.sendDM(dmSenderId, errorText)
                      continue
                    }
                  }

                  const field = (run as any).waitingForField as string
                  // Guardar en Contact.fields
                  await Contact.findByIdAndUpdate(contact._id, { $set: { [`fields.${field}`]: dmText.trim() } })

                  // Guardar en Lead
                  if ((run as any).leadId) {
                    const leadUpdate: Record<string, any> = { [field]: dmText.trim() }
                    // Actualizar etapa según el campo
                    const etapa = field === 'correo' ? 'correo_capturado' : 'respondio'
                    await updateLeadEtapa((run as any).leadId.toString(), etapa)
                    await Lead.findByIdAndUpdate((run as any).leadId, { $set: leadUpdate })
                  }

                  // Avanzar al siguiente nodo
                  const edge = (flow.edges as any[]).find((e: any) => e.source === run.nodoActual)
                  const ch = new InstagramChannel(account.accessToken, account.igUserId)
                  if (edge) {
                    await Run.findByIdAndUpdate(run._id, {
                      $set: { estado: 'corriendo', nodoActual: edge.target },
                      $unset: { waitingForField: '', collectValidate: '' },
                    })
                    await executeFrom(run.id, flow, edge.target, ch)
                  } else {
                    await Run.findByIdAndUpdate(run._id, { estado: 'listo' })
                  }
                  continue
                }
              }
            }
          }
        }

        // DM que no es collectInput ni opt-out: marcar como pendiente para el scheduler
        await Event.findOneAndUpdate({ idExterno: dmMid }, { $set: { procesado: false } })
      }
      // Comentarios (changes)
      for (const change of entry.changes ?? []) {
        const id = change.value?.id ?? `${entry.id}-${change.field}-${Date.now()}`
        await Event.updateOne(
          { idExterno: id },
          { $setOnInsert: { idExterno: id, payload: change.value, procesado: false } },
          { upsert: true }
        )
      }
    }

    return reply.send('EVENT_RECEIVED')
  })
}
