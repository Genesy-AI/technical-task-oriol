const cooldowns: Map<string, number> = new Map()

const DEFAULT_MIN_INTERVAL_MS = 0

export async function rateLimitProvider(providerName: string, minIntervalMs: number = DEFAULT_MIN_INTERVAL_MS): Promise<void> {
  if (minIntervalMs <= 0) return

  const now = Date.now()
  const lastCall = cooldowns.get(providerName) ?? 0
  const elapsed = now - lastCall

  if (elapsed < minIntervalMs) {
    await new Promise((resolve) => setTimeout(resolve, minIntervalMs - elapsed))
  }

  cooldowns.set(providerName, Date.now())
}
