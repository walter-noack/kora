import { Flow } from '../models/flow'
import { Run } from '../models/run'
import { Contact } from '../models/contact'
import { MessageLog } from '../models/messageLog'
import { InstagramChannel } from '../channels/instagram'
import { Account } from '../models/account'
import { updateLeadEtapa } from '../models/lead'

const MS_24H = 24 * 60 * 60 * 1000
const COOLDOWN_MS = 60 * 1000 // 1 minuto entre ejecuciones del mismo flujo por contacto

export async function startFlow(flowId: string, contactId: string, channel: InstagramChannel, commentId?: string, keyword?: string): Promise<string | null> {
  const flow = await Flow.findById(flowId)
  if (!flow || !flow.activo) return null

  // Cooldown: evitar loops
  const reciente = await Run.findOne({
    flowId,
    contactId,
    createdAt: { $gt: new Date(Date.now() - COOLDOWN_MS) },
  })
  if (reciente) return null

  // Chequear optOut
  const contact = await Contact.findById(contactId)
  if ((contact as any)?.optOut) return null

  // El primer nodo es el trigger — empezar desde el nodo siguiente conectado a él
  const triggerNode = (flow.nodes as any[]).find((n: any) => n.type === 'trigger')
  if (!triggerNode) return null
  const primerEdge = (flow.edges as any[]).find((e: any) => e.source === triggerNode.id)
  if (!primerEdge) return null // flujo sin pasos después del trigger

  const run = await Run.create({ flowId, contactId, nodoActual: primerEdge.target, estado: 'corriendo', commentId, keyword })
  await executeFrom(run.id, flow, primerEdge.target, channel)
  return run.id
}

export async function executeFrom(runId: string, flow: any, nodeId: string, channel: InstagramChannel) {
  const run = await Run.findById(runId)
  if (!run) return

  const node = flow.nodes.find((n: any) => n.id === nodeId)
  if (!node) {
    await Run.findByIdAndUpdate(runId, { estado: 'listo' })
    return
  }

  try {
    await executeNode(node, run, channel)

    // Buscar el siguiente nodo por los edges
    const edge = flow.edges.find((e: any) => e.source === nodeId)
    if (!edge) {
      await Run.findByIdAndUpdate(runId, { estado: 'listo' })
      return
    }

    await Run.findByIdAndUpdate(runId, { nodoActual: edge.target })
    await executeFrom(runId, flow, edge.target, channel)
  } catch (err: any) {
    if (err.message === '__WAIT__' || err.message === '__WAIT_REPLY__') return
    console.error('[executor] error en nodo', nodeId, ':', err.message)
    await Run.findByIdAndUpdate(runId, { estado: 'error', errorMsg: err.message })
  }
}

function interpolate(text: string, contact: any, keyword?: string): string {
  const now = new Date().toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' })
  return text
    .replace(/\{\{nombre\}\}/gi, contact.username ?? contact.igScopedId)
    .replace(/\{\{usuario\}\}/gi, contact.username ? `@${contact.username}` : contact.igScopedId)
    .replace(/\{\{keyword\}\}/gi, keyword ?? '')
    .replace(/\{\{fecha\}\}/gi, now)
}

async function executeNode(node: any, run: any, channel: InstagramChannel) {
  const contact = await Contact.findById(run.contactId)
  if (!contact) throw new Error('Contacto no encontrado')

  switch (node.type) {
    case 'sendDM': {
      // Si viene de un comentario usar comment_id (abre ventana de 7 días)
      // Si viene de DM directo verificar ventana de 24h
      const recipientId = run.commentId ? `comment:${run.commentId}` : contact.igScopedId
      if (!run.commentId && contact.lastMessageAt) {
        const diff = Date.now() - contact.lastMessageAt.getTime()
        if (diff > MS_24H) throw new Error('Fuera de ventana de 24h')
      }
      const text = interpolate(node.data.text ?? '', contact, run.keyword)
      const { messageId } = await channel.sendDM(recipientId, text)
      await MessageLog.create({
        contactId: contact._id,
        direccion: 'saliente',
        texto: text,
        metaId: messageId,
      })
      if (run.leadId) await updateLeadEtapa(run.leadId.toString(), 'dm_enviado')
      break
    }

    case 'tagContact': {
      await Contact.findByIdAndUpdate(contact._id, {
        $addToSet: { tags: node.data.tag },
      })
      break
    }

    case 'saveField': {
      await Contact.findByIdAndUpdate(contact._id, {
        $set: { [`fields.${node.data.key}`]: node.data.value },
      })
      break
    }

    case 'sendDMButton': {
      const recipientId = run.commentId ? `comment:${run.commentId}` : contact.igScopedId
      const text = interpolate(node.data.text ?? '', contact, run.keyword)
      const { messageId } = await channel.sendDMWithButton(recipientId, text, node.data.buttonLabel ?? 'Ver más', run._id.toString())
      await MessageLog.create({ contactId: contact._id, direccion: 'saliente', texto: text, metaId: messageId })
      await Run.findByIdAndUpdate(run._id, { $set: { estado: 'esperando_respuesta' }, $unset: { commentId: '' } })
      throw new Error('__WAIT_REPLY__')
    }

    case 'wait': {
      const runAt = new Date(Date.now() + node.data.delayMs)
      await Run.findByIdAndUpdate(run._id, { estado: 'esperando', runAt })
      // El scheduler lo retoma después — detenemos la ejecución acá
      throw new Error('__WAIT__')
    }

    case 'collectInput': {
      const recipientId = run.commentId ? `comment:${run.commentId}` : contact.igScopedId
      const text = interpolate(node.data.text ?? '', contact, run.keyword)
      const { messageId } = await channel.sendDM(recipientId, text)
      await MessageLog.create({ contactId: contact._id, direccion: 'saliente', texto: text, metaId: messageId })
      await Run.findByIdAndUpdate(run._id, {
        $set: {
          estado: 'esperando_respuesta',
          waitingForField: node.data.field ?? 'respuesta',
          collectValidate: node.data.validate ?? '',
        },
        $unset: { commentId: '' },
      })
      throw new Error('__WAIT_REPLY__')
    }

    default:
      throw new Error(`Nodo desconocido: ${node.type}`)
  }
}
