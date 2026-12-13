import type { FastifyInstance } from 'fastify'
import { Contact } from '../models/contact'
import { MessageLog } from '../models/messageLog'
import { Run } from '../models/run'
import { Account } from '../models/account'

export async function contactRoutes(app: FastifyInstance) {
  app.get('/contacts', { onRequest: [app.authenticate] }, async (req) => {
    const { q } = req.query as { q?: string }
    const filter: any = {}
    if (q) filter.username = { $regex: q, $options: 'i' }

    const [contacts, accounts] = await Promise.all([
      Contact.find(filter).sort({ lastMessageAt: -1 }).limit(200).lean(),
      Account.find({}, { _id: 1, username: 1 }).lean(),
    ])
    const accountMap = Object.fromEntries(accounts.map((a: any) => [String(a._id), a.username]))
    return contacts.map((c: any) => ({ ...c, cuentaUsername: accountMap[String(c.accountId)] ?? '' }))
  })

  app.get('/contacts/:id', { onRequest: [app.authenticate] }, async (req, reply) => {
    const { id } = req.params as any
    const [contact, runs, accounts] = await Promise.all([
      Contact.findById(id).lean(),
      Run.find({ contactId: id }).populate('flowId', 'nombre').sort({ createdAt: -1 }).limit(20).lean(),
      Account.find({}, { _id: 1, username: 1 }).lean(),
    ])
    if (!contact) return reply.status(404).send({ error: 'No encontrado' })
    const accountMap = Object.fromEntries(accounts.map((a: any) => [String(a._id), a.username]))
    return { ...contact, cuentaUsername: accountMap[String((contact as any).accountId)] ?? '', runs }
  })

  app.get('/contacts/:id/messages', { onRequest: [app.authenticate] }, async (req) => {
    const { id } = req.params as any
    return MessageLog.find({ contactId: id }).sort({ createdAt: 1 }).limit(200)
  })

  app.delete('/contacts/:id', { onRequest: [app.authenticate] }, async (req, reply) => {
    const { id } = req.params as any
    const result = await Contact.findByIdAndDelete(id)
    if (!result) return reply.status(404).send({ error: 'No encontrado' })
    return { ok: true }
  })

  app.patch('/contacts/:id/optout', { onRequest: [app.authenticate] }, async (req, reply) => {
    const { id } = req.params as any
    const { optOut } = req.body as { optOut: boolean }
    const contact = await Contact.findByIdAndUpdate(id, { optOut }, { new: true })
    if (!contact) return reply.status(404).send({ error: 'No encontrado' })
    return { ok: true, optOut: contact.optOut }
  })
}
