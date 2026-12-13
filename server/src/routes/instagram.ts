import type { FastifyInstance } from 'fastify'
import { Account } from '../models/account'

const GRAPH = 'https://graph.facebook.com/v21.0'
// Unified Login (Instagram OAuth) — para apps con "Inicio de sesión unificado"
const IG_AUTH = 'https://www.instagram.com/oauth/authorize'
const IG_TOKEN = 'https://api.instagram.com/oauth/access_token'
const IG_LONG_TOKEN = 'https://graph.instagram.com/access_token'
const SCOPES = 'instagram_basic,instagram_manage_messages,instagram_manage_comments'

export async function instagramRoutes(app: FastifyInstance) {

  // GET /instagram/auth — redirige al OAuth de Instagram (Unified Login con config_id)
  app.get('/instagram/auth', async (req, reply) => {
    const appId = process.env.META_APP_ID!
    const baseUrl = process.env.BASE_URL!
    const redirectUri = `${baseUrl}/instagram/callback`
    const configId = process.env.META_CONFIG_ID!
    const url = `https://www.facebook.com/dialog/oauth?client_id=${appId}&config_id=${configId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code`
    return reply.redirect(url)
  })

  // GET /instagram/callback — recibe el code, intercambia por token, guarda cuenta
  app.get('/instagram/callback', async (req, reply) => {
    const { code, error } = req.query as { code?: string; error?: string }
    const appId = process.env.META_APP_ID!
    const appSecret = process.env.META_APP_SECRET!
    const baseUrl = process.env.BASE_URL!
    const frontendUrl = process.env.FRONTEND_URL!
    const redirectUri = `${baseUrl}/instagram/callback`

    if (error || !code) {
      return reply.redirect(`${frontendUrl}/?oauth=error&reason=${encodeURIComponent(error ?? 'sin_codigo')}`)
    }

    // 1. Intercambiar code por token (Unified Login usa endpoint de Facebook)
    const tokenRes = await fetch(`${GRAPH}/oauth/access_token?client_id=${appId}&client_secret=${appSecret}&redirect_uri=${encodeURIComponent(redirectUri)}&code=${code}`)
    const tokenData = await tokenRes.json() as any
    if (tokenData.error || !tokenData.access_token) {
      console.error('[oauth] token exchange error:', JSON.stringify(tokenData))
      return reply.redirect(`${frontendUrl}/?oauth=error&reason=token_exchange`)
    }
    const shortToken: string = tokenData.access_token

    // 2. Intercambiar por token de larga duración (60 días)
    const longRes = await fetch(`${GRAPH}/oauth/access_token?grant_type=fb_exchange_token&client_id=${appId}&client_secret=${appSecret}&fb_exchange_token=${shortToken}`)
    const longData = await longRes.json() as any
    if (longData.error) {
      console.error('[oauth] long-lived token error:', JSON.stringify(longData.error))
      return reply.redirect(`${frontendUrl}/?oauth=error&reason=long_token`)
    }
    const longToken: string = longData.access_token
    const expiresIn: number = longData.expires_in ?? 5184000
    const tokenExpiresAt = new Date(Date.now() + expiresIn * 1000)

    // 3. Obtener cuentas de Instagram vinculadas via páginas de Facebook
    const pagesRes = await fetch(`${GRAPH}/me/accounts?fields=instagram_business_account{id,username}&access_token=${longToken}`)
    const pagesData = await pagesRes.json() as any

    const igAccounts = (pagesData.data ?? [])
      .map((p: any) => p.instagram_business_account)
      .filter((ig: any) => ig?.id)

    if (!igAccounts.length) {
      // Fallback para System User: buscar via /me/businesses
      const bizRes = await fetch(`${GRAPH}/me/businesses?fields=instagram_accounts{id,username}&access_token=${longToken}`)
      const bizData = await bizRes.json() as any
      for (const biz of bizData.data ?? []) {
        for (const ig of biz.instagram_accounts?.data ?? []) {
          if (ig?.id) igAccounts.push(ig)
        }
      }
    }

    if (!igAccounts.length) {
      return reply.redirect(`${frontendUrl}/?oauth=error&reason=no_ig_accounts`)
    }

    // 4. Guardar cada cuenta de Instagram
    for (const ig of igAccounts) {
      await Account.updateOne(
        { igUserId: ig.id },
        { $set: { igUserId: ig.id, username: ig.username ?? '', accessToken: longToken, tokenExpiresAt, activa: true } },
        { upsert: true }
      )
    }

    const usernames = igAccounts.map((ig: any) => `@${ig.username}`).join(', ')
    return reply.redirect(`${frontendUrl}/?oauth=ok&accounts=${encodeURIComponent(usernames)}`)
  })

  // POST /instagram/connect — conectar cuenta manualmente con token de System User
  app.post('/instagram/connect', { onRequest: [app.authenticate] }, async (req, reply) => {
    const { token, igUserId } = req.body as { token: string; igUserId: string }
    if (!token || !igUserId) return reply.status(400).send({ error: 'token e igUserId son requeridos' })

    // Verificar token y obtener username vía IG Graph API
    const meRes = await fetch(`${GRAPH}/${igUserId}?fields=id,username&access_token=${token}`)
    const meData = await meRes.json() as any
    if (meData.error || !meData.id) {
      console.error('[connect] token inválido:', JSON.stringify(meData))
      return reply.status(400).send({ error: 'Token inválido o igUserId incorrecto' })
    }

    const username: string = meData.username ?? igUserId
    const tokenExpiresAt = new Date(Date.now() + 60 * 24 * 3600 * 1000) // 60 días estimado

    await Account.updateOne(
      { igUserId: meData.id },
      { $set: { igUserId: meData.id, username, accessToken: token, tokenExpiresAt, activa: true } },
      { upsert: true }
    )

    return { ok: true, username }
  })

  // Listar cuentas conectadas
  app.get('/instagram/accounts', { onRequest: [app.authenticate] }, async () => {
    return Account.find({}, { accessToken: 0 })
  })

  // Prueba de eco: enviar DM a un usuario (para probar que el token funciona)
  app.post('/instagram/echo', { onRequest: [app.authenticate] }, async (req, reply) => {
    const { igUserId, recipientId, text } = req.body as { igUserId: string; recipientId: string; text: string }
    const account = await Account.findOne({ igUserId, activa: true })
    if (!account) return reply.status(404).send({ error: 'Cuenta no encontrada' })

    const res = await fetch(`${GRAPH}/me/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        recipient: { id: recipientId },
        message: { text },
        access_token: account.accessToken,
      }),
    })
    return res.json()
  })
}
