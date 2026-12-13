import { processPendingEvents, resumeWaitingRuns } from '../engine/worker'

// Punto de entrada para Lambda (EventBridge) o loop local
export async function runScheduler() {
  await processPendingEvents()
  await resumeWaitingRuns()
}

// Loop local para desarrollo
export function startSchedulerLoop(intervalMs = 5000) {
  console.log(`Scheduler iniciado (cada ${intervalMs / 1000}s)`)
  setInterval(async () => {
    try {
      await runScheduler()
    } catch (err) {
      console.error('Scheduler error:', err)
    }
  }, intervalMs)
}
