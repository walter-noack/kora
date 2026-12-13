import type { FastifyInstance } from 'fastify'
import { Lead } from '../models/lead'

export async function leadRoutes(app: FastifyInstance) {
  app.delete('/leads/:id', { onRequest: [app.authenticate] }, async (req, reply) => {
    const { id } = req.params as { id: string }
    const result = await Lead.findByIdAndDelete(id)
    if (!result) return reply.status(404).send({ error: 'Lead no encontrado' })
    return { ok: true }
  })

  // GET /leads?cuenta=&servicio=&etapa=&mediaId=&limit=&offset=
  app.get('/leads', { onRequest: [app.authenticate] }, async (req) => {
    const { cuenta, servicio, etapa, mediaId, limit = '50', offset = '0' } = req.query as Record<string, string>
    const filter: Record<string, any> = {}
    if (cuenta) filter.cuenta = cuenta
    if (servicio) filter.servicio = servicio
    if (etapa) filter.etapa = etapa
    if (mediaId) filter.mediaId = mediaId

    const [leads, total] = await Promise.all([
      Lead.find(filter).sort({ createdAt: -1 }).skip(Number(offset)).limit(Number(limit)).lean(),
      Lead.countDocuments(filter),
    ])
    return { leads, total }
  })

  // GET /leads/stats?mediaId=
  app.get('/leads/stats', { onRequest: [app.authenticate] }, async (req) => {
    const { mediaId } = req.query as Record<string, string>
    const match: Record<string, any> = {}
    if (mediaId) match.mediaId = mediaId

    const pipeline = [
      { $match: match },
      {
        $group: {
          _id: '$mediaId',
          comentarios: { $sum: 1 },
          dms: { $sum: { $cond: [{ $in: ['$etapa', ['dm_enviado', 'respondio', 'correo_capturado', 'agendo', 'pago']] }, 1, 0] } },
          correos: { $sum: { $cond: [{ $in: ['$etapa', ['correo_capturado', 'agendo', 'pago']] }, 1, 0] } },
        },
      },
    ]
    const rows = await Lead.aggregate(pipeline)
    const stats: Record<string, { comentarios: number; dms: number; correos: number }> = {}
    for (const r of rows) {
      stats[r._id ?? 'sin_reel'] = { comentarios: r.comentarios, dms: r.dms, correos: r.correos }
    }
    return stats
  })

  // GET /leads/export.csv
  app.get('/leads/export.csv', { onRequest: [app.authenticate] }, async (req, reply) => {
    const { cuenta, servicio, etapa, mediaId } = req.query as Record<string, string>
    const filter: Record<string, any> = {}
    if (cuenta) filter.cuenta = cuenta
    if (servicio) filter.servicio = servicio
    if (etapa) filter.etapa = etapa
    if (mediaId) filter.mediaId = mediaId

    const leads = await Lead.find(filter).sort({ createdAt: -1 }).lean()

    const headers = ['igUsername','igUserId','cuenta','servicio','palabraClave','mediaId','etapa','correo','respuestaCalificadora','commentId','optOut','createdAt']
    const rows = leads.map(l => [
      l.igUsername ?? '',
      l.igUserId,
      l.cuenta ?? '',
      l.servicio ?? '',
      l.palabraClave ?? '',
      l.mediaId ?? '',
      l.etapa,
      l.correo ?? '',
      (l.respuestaCalificadora ?? '').replace(/,/g, ';').replace(/\n/g, ' '),
      l.commentId ?? '',
      l.optOut ? '1' : '0',
      l.createdAt ? new Date(l.createdAt).toISOString() : '',
    ])

    const csv = [headers, ...rows].map(r => r.join(',')).join('\n')
    reply.header('Content-Type', 'text/csv; charset=utf-8')
    reply.header('Content-Disposition', 'attachment; filename="leads.csv"')
    return reply.send(csv)
  })
}
