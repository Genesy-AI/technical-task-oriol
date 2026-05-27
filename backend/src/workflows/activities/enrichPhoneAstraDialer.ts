import type { EnrichPhoneParams } from '../../providers/types'
import { rateLimitProvider } from '../../providers/rateLimiter'

const ASTRA_DIALER_URL = 'https://api.enginy.ai/api/tmp/astraDialer'
const ASTRA_DIALER_AUTH = '1234jhgf'
const ASTRA_DIALER_RATE_LIMIT_MS = 0

export async function enrichPhoneAstraDialer(params: EnrichPhoneParams): Promise<string | null> {
  await rateLimitProvider('astraDialer', ASTRA_DIALER_RATE_LIMIT_MS)

  const response = await fetch(ASTRA_DIALER_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apiKey: ASTRA_DIALER_AUTH,
    },
    body: JSON.stringify({
      email: params.email,
    }),
  })

  if (!response.ok) {
    throw new Error(`Astra Dialer returned ${response.status}`)
  }

  const data = (await response.json()) as { phoneNmbr: string | null | undefined }
  return data.phoneNmbr ?? null
}
