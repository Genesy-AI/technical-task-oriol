import type { EnrichPhoneParams } from '../../providers/types'
import { rateLimitProvider } from '../../providers/rateLimiter'

const ORION_CONNECT_URL = 'https://api.enginy.ai/api/tmp/orionConnect'
const ORION_CONNECT_AUTH = 'mySecretKey123'
const ORION_CONNECT_RATE_LIMIT_MS = 0

export async function enrichPhoneOrionConnect(params: EnrichPhoneParams): Promise<string | null> {
  await rateLimitProvider('orionConnect', ORION_CONNECT_RATE_LIMIT_MS)

  const response = await fetch(ORION_CONNECT_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-auth-me': ORION_CONNECT_AUTH,
    },
    body: JSON.stringify({
      fullName: params.fullName,
      companyWebsite: params.companyName ? `www.${params.companyName.toLowerCase().replace(/\s+/g, '')}.com` : 'example.com',
    }),
  })

  if (!response.ok) {
    throw new Error(`Orion Connect returned ${response.status}`)
  }

  const data = (await response.json()) as { phone: string | null }
  return data.phone ?? null
}
