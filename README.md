# Kora

Plataforma de automatización de Instagram DMs para cuentas de negocio. Detecta keywords en comentarios y DMs, ejecuta flujos visuales y captura leads.

## Stack

- **Backend**: Node.js + Fastify + TypeScript, desplegado en AWS Lambda (SAM)
- **Frontend**: React + Vite PWA, hospedado en cPanel
- **DB**: MongoDB Atlas
- **Webhooks**: Meta Graph API v27 (Instagram)

## Funcionalidades

- Flujos visuales con nodos: `sendDM`, `collectInput`, `sendDMButton`, `wait`, `tagContact`, `saveField`
- Gatilladores por keyword en comentario o DM directo
- Captura de leads con historial de etapas (comentó → DM → respondió → correo capturado)
- Validación de email en `collectInput`
- Opt-out por palabra clave ("stop", "baja")
- Múltiples cuentas de Instagram conectadas
- Vista de leads con filtros y exportación CSV
- PWA instalable en móvil

## Estructura

```
server/          # Backend Lambda (TypeScript)
  src/
    engine/      # executor.ts (state machine) + worker.ts (scheduler)
    models/      # Mongoose schemas
    routes/      # Fastify routes
    channels/    # InstagramChannel
web/             # Frontend React (Vite)
  src/
    pages/       # Dashboard, Flows, FlowEditor, Logs, Contacts, Leads
template.yaml    # SAM template
```

## Deploy

```bash
# Backend
cd server && npx tsc && cd .. && sam build && sam deploy

# Reciclar instancias Lambda calientes
aws lambda put-function-concurrency --function-name <fn> --reserved-concurrent-executions 0
aws lambda delete-function-concurrency --function-name <fn>

# Frontend
cd web && npm run build
# Subir web/dist/ a cPanel
```

## Variables de entorno (SSM)

| Parámetro | Descripción |
|---|---|
| `/kora/MONGODB_URI` | Conexión a MongoDB Atlas |
| `/kora/JWT_SECRET` | Secret para tokens de sesión |
| `/kora/META_APP_ID` | ID de la app en Meta for Developers |
| `/kora/META_APP_SECRET` | Secret de la app Meta |
| `/kora/META_VERIFY_TOKEN` | Token de verificación del webhook |
| `/kora/META_CONFIG_ID` | Config ID del Inicio de Sesión Unificado |
| `/kora/BASE_URL` | URL pública de la API Lambda |
| `/kora/FRONTEND_URL` | URL del frontend (para redirects OAuth) |
