import { Event } from '../models/event'
import { Flow } from '../models/flow'
import { Contact } from '../models/contact'
import { Account } from '../models/account'
import { Run } from '../models/run'
import { MessageLog } from '../models/messageLog'
import { Lead } from '../models/lead'
import { InstagramChannel } from '../channels/instagram'
import { startFlow, executeFrom } from './executor'

export async function processPendingEvents() {
  const total = await Event.countDocuments({})
  const count = await Event.countDocuments({ procesado: false })
  if (count > 0) console.log('[scheduler] pendientes:', count)
  const events = await Event.find({ procesado: false }).limit(20)
  for (const event of events) {
    try {
      await processEvent(event)
      await Event.findByIdAndUpdate(event._id, { procesado: true })
    } catch (err: any) {
      await Event.findByIdAndUpdate(event._id, { procesado: true, error: err.message })
    }
  }
}

async function processEvent(event: any) {
  const payload = event.payload
  // Comentario entrante (Fase 4)
  if (payload?.from?.id && payload?.media?.id !== undefined) {
    await processComment(payload)
    return
  }

  // DM entrante
  const senderId = payload?.sender?.id
  const recipientId = payload?.recipient?.id
  const text: string = payload?.message?.text ?? ''
  if (!senderId || !recipientId || payload?.message?.is_echo) return

  const account = await Account.findOne({ igUserId: recipientId, activa: true })
  if (!account) return

  const contact = await Contact.findOneAndUpdate(
    { accountId: account._id, igScopedId: senderId },
    { $set: { lastMessageAt: new Date() } },
    { upsert: true, new: true }
  )

  await MessageLog.create({
    contactId: contact._id,
    direccion: 'entrante',
    texto: text,
    metaId: payload?.message?.mid,
  }).catch(() => {})

  const flows = await Flow.find({ accountId: account._id, activo: true })
  const channel = new InstagramChannel(account.accessToken, account.igUserId)

  for (const flow of flows) {
    const trigger = flow.trigger as any
    if (trigger.tipo === 'keyword_dm') {
      const keyword: string = trigger.keyword ?? ''
      if (keyword && text.toLowerCase().includes(keyword.toLowerCase())) {
        await startFlow(flow.id, contact.id, channel)
      }
    } else if (trigger.tipo === 'first_message') {
      const previos = await MessageLog.countDocuments({ contactId: contact._id, direccion: 'entrante' })
      if (previos <= 1) await startFlow(flow.id, contact.id, channel)
    }
  }
}

async function processComment(payload: any) {
  const commenterId = payload.from.id
  const commentId = payload.id
  const text: string = payload.text ?? ''
  const mediaId: string = payload.media?.id ?? ''

  // Ignorar respuestas (tienen parent_id)
  if (payload.parent_id) return

  const username: string = payload.from?.username ?? ''

  // Iterar todas las cuentas activas para encontrar la que tiene el flujo que coincide
  const accounts = await Account.find({ activa: true })
  if (!accounts.length) return

  for (const account of accounts) {
    if (commenterId === account.igUserId) continue

    const flows = await Flow.find({ accountId: account._id, activo: true })

    for (const flow of flows) {
      const trigger = flow.trigger as any
      if (trigger.tipo !== 'keyword_comment') continue
      const keywords: string[] = (trigger.keyword ?? '').split(',').map((k: string) => k.trim()).filter(Boolean)
      const postId: string = trigger.postId ?? ''
      if (postId && postId !== mediaId) continue
      if (keywords.length > 0 && !keywords.some((k: string) => text.toLowerCase().includes(k.toLowerCase()))) continue

      const matchedKeyword = keywords.find((k: string) => text.toLowerCase().includes(k.toLowerCase())) ?? ''
      console.log('[processComment] match:', account.username, '| keyword:', matchedKeyword, '| sender:', commenterId)

      const contact = await Contact.findOneAndUpdate(
        { accountId: account._id, igScopedId: commenterId },
        {
          $setOnInsert: { accountId: account._id, igScopedId: commenterId },
          $set: { ...(username ? { username } : {}) },
        },
        { upsert: true, new: true }
      )

      const channel = new InstagramChannel(account.accessToken, account.igUserId)

      // Auto-reply al comentario
      const replyOptions: string[] = Array.isArray(trigger.replyTexts) && trigger.replyTexts.length > 0
        ? trigger.replyTexts.filter(Boolean)
        : trigger.replyText ? [trigger.replyText] : []
      if (replyOptions.length > 0) {
        const replyText = replyOptions[Math.floor(Math.random() * replyOptions.length)]
        try {
          await channel.replyToComment(commentId, replyText)
        } catch (e: any) { console.error('[processComment] replyToComment error:', e.message) }
      }

      const servicio: string = (trigger as any).servicio ?? ''
      const cuenta: string = account.username ?? ''
      const lead = await Lead.findOneAndUpdate(
        { igUserId: commenterId, cuenta, palabraClave: matchedKeyword },
        {
          $setOnInsert: {
            igUserId: commenterId,
            igUsername: username,
            cuenta,
            servicio,
            palabraClave: matchedKeyword,
            mediaId,
            mediaPermalink: payload.media?.permalink ?? '',
            commentId,
            etapa: 'comento',
            historialEtapas: [{ etapa: 'comento', fecha: new Date() }],
          },
        },
        { upsert: true, new: true }
      )

      const run = await startFlow(flow.id, contact.id, channel, commentId, matchedKeyword)
      if (run && lead) {
        await Run.findByIdAndUpdate(run, { leadId: lead._id })
      }
    }
  }
}

export async function resumeWaitingRuns() {
  const runs = await Run.find({
    estado: 'esperando',
    runAt: { $lte: new Date() },
  }).populate('flowId')

  for (const run of runs) {
    try {
      const flow = run.flowId as any
      const account = await Account.findById(flow.accountId)
      if (!account) continue
      const channel = new InstagramChannel(account.accessToken, account.igUserId)
      await Run.findByIdAndUpdate(run._id, { estado: 'corriendo' })
      await executeFrom(run.id, flow, run.nodoActual, channel)
    } catch (err: any) {
      await Run.findByIdAndUpdate(run._id, { estado: 'error', errorMsg: err.message })
    }
  }
}
