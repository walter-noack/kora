import type { FastifyInstance } from 'fastify'
import { Flow } from '../models/flow'
import { Account } from '../models/account'

export async function flowRoutes(app: FastifyInstance) {
  app.get('/flows', { onRequest: [app.authenticate] }, async () => {
    const [flows, accounts] = await Promise.all([
      Flow.find().sort({ createdAt: -1 }).lean(),
      Account.find({}, { _id: 1, username: 1 }).lean(),
    ])
    const accountMap = Object.fromEntries(accounts.map((a: any) => [String(a._id), a.username]))
    return flows.map((f: any) => ({ ...f, cuentaUsername: accountMap[String(f.accountId)] ?? '' }))
  })

  app.post('/flows', { onRequest: [app.authenticate] }, async (req, reply) => {
    const body = req.body as any
    const flow = await Flow.create(body)
    return reply.status(201).send(flow)
  })

  app.get('/flows/:id', { onRequest: [app.authenticate] }, async (req, reply) => {
    const { id } = req.params as any
    const flow = await Flow.findById(id)
    if (!flow) return reply.status(404).send({ error: 'No encontrado' })
    return flow
  })

  app.put('/flows/:id', { onRequest: [app.authenticate] }, async (req, reply) => {
    const { id } = req.params as any
    const flow = await Flow.findByIdAndUpdate(id, req.body as any, { new: true })
    if (!flow) return reply.status(404).send({ error: 'No encontrado' })
    return flow
  })

  app.delete('/flows/:id', { onRequest: [app.authenticate] }, async (req, reply) => {
    const { id } = req.params as any
    await Flow.findByIdAndDelete(id)
    return reply.status(204).send()
  })
}
