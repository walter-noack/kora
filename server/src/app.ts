import Fastify from 'fastify'
import cors from '@fastify/cors'
import jwt from '@fastify/jwt'
import { authRoutes } from './routes/auth'
import { webhookRoutes } from './routes/webhook'
import { instagramRoutes } from './routes/instagram'
import { flowRoutes } from './routes/flows'
import { contactRoutes } from './routes/contacts'
import { runRoutes } from './routes/runs'
import { leadRoutes } from './routes/leads'

export function buildApp() {
  const app = Fastify({ logger: true })

  app.addContentTypeParser('application/json', { parseAs: 'buffer' }, (req, body, done) => {
    ;(req as any).rawBody = body
    try {
      done(null, JSON.parse(body.toString()))
    } catch (err: any) {
      done(err, undefined)
    }
  })

  app.register(cors, {
    origin: [
      'https://kora.mellamowalter.cl',
      'http://localhost:5173',
    ],
    credentials: true,
  })

  app.register(jwt, { secret: process.env.JWT_SECRET! })

  app.decorate('authenticate', async function (req: any, reply: any) {
    try {
      await req.jwtVerify()
    } catch {
      reply.status(401).send({ error: 'No autorizado' })
    }
  })

  app.get('/health', async () => ({ ok: true, ts: new Date().toISOString() }))

  app.register(authRoutes)
  app.register(webhookRoutes)
  app.register(instagramRoutes)
  app.register(flowRoutes)
  app.register(contactRoutes)
  app.register(runRoutes)
  app.register(leadRoutes)

  return app
}
