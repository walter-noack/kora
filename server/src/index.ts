import 'dotenv/config'
import { buildApp } from './app'
import { connectDB } from './db'
import { startSchedulerLoop } from './scheduler'

async function start() {
  await connectDB(process.env.MONGODB_URI!)
  const app = buildApp()
  await app.listen({ port: Number(process.env.PORT ?? 3000), host: '0.0.0.0' })
  startSchedulerLoop(5000)
}

start().catch((err) => {
  console.error(err)
  process.exit(1)
})
