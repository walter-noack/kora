import { connectDB } from './db'
import { runScheduler } from './scheduler'

let connected = false

export const handler = async () => {
  if (!connected) {
    await connectDB(process.env.MONGODB_URI!)
    connected = true
  }
  await runScheduler()
  return { ok: true }
}
