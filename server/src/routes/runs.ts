import type { FastifyInstance } from 'fastify'
import { Run } from '../models/run'
import { Account } from '../models/account'

export async function runRoutes(app: FastifyInstance) {
  app.get('/runs', { onRequest: [app.authenticate] }, async () => {
    const [runs, accounts] = await Promise.all([
      Run.find()
        .populate('flowId', 'nombre accountId')
        .populate('contactId', 'username igScopedId')
        .sort({ createdAt: -1 })
        .limit(100)
        .lean(),
      Account.find({}, { _id: 1, username: 1 }).lean(),
    ])
    const accountMap = Object.fromEntries(accounts.map((a: any) => [String(a._id), a.username]))
    return runs.map((r: any) => ({
      ...r,
      cuentaUsername: accountMap[String(r.flowId?.accountId)] ?? '',
    }))
  })
}
