import 'dotenv/config'
import serverlessHttp from 'serverless-http'
import { buildApp } from './app'
import { connectDB } from './db'

// Reutilizar la conexión entre invocaciones en caliente
let cachedHandler: ReturnType<typeof serverlessHttp> | null = null

async function getHandler() {
  if (!cachedHandler) {
    await connectDB(process.env.MONGODB_URI!)
    const app = buildApp()
    await app.ready()
    cachedHandler = serverlessHttp(app.server)
  }
  return cachedHandler
}

export const handler = async (event: any, context: any) => {
  const h = await getHandler()
  return h(event, context)
}
