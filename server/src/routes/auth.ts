import type { FastifyInstance } from 'fastify'
import bcrypt from 'bcryptjs'
import { User } from '../models/user'

export async function authRoutes(app: FastifyInstance) {
  app.post('/auth/register', async (req, reply) => {
    const { email, password } = req.body as { email: string; password: string }
    const existing = await User.findOne({ email })
    if (existing) return reply.status(409).send({ error: 'Usuario ya existe' })
    const passwordHash = await bcrypt.hash(password, 10)
    await User.create({ email, passwordHash })
    return reply.status(201).send({ ok: true })
  })

  app.post('/auth/login', async (req, reply) => {
    const { email, password } = req.body as { email: string; password: string }
    const user = await User.findOne({ email })
    if (!user) return reply.status(401).send({ error: 'Credenciales inválidas' })
    const ok = await bcrypt.compare(password, user.passwordHash)
    if (!ok) return reply.status(401).send({ error: 'Credenciales inválidas' })
    const token = app.jwt.sign({ sub: user._id.toString(), email: user.email })
    return { token }
  })

  app.get('/auth/me', { onRequest: [app.authenticate] }, async (req) => {
    return req.user
  })

  app.post('/auth/change-password', { onRequest: [app.authenticate] }, async (req, reply) => {
    const { currentPassword, newPassword } = req.body as { currentPassword: string; newPassword: string }
    const user = await User.findById((req.user as any).sub)
    if (!user) return reply.status(404).send({ error: 'Usuario no encontrado' })
    const ok = await bcrypt.compare(currentPassword, user.passwordHash)
    if (!ok) return reply.status(401).send({ error: 'Contraseña actual incorrecta' })
    if (!newPassword || newPassword.length < 6) return reply.status(400).send({ error: 'La nueva contraseña debe tener al menos 6 caracteres' })
    user.passwordHash = await bcrypt.hash(newPassword, 10)
    await user.save()
    return { ok: true }
  })
}
