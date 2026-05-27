import type { EnrichPhoneParams } from '../../providers/types'
import { rateLimitProvider } from '../../providers/rateLimiter'

const NIMBUS_LOOKUP_URL = 'https://api.enginy.ai/api/tmp/numbusLookup'
const NIMBUS_LOOKUP_AUTH = '000099998888'
const NIMBUS_LOOKUP_RATE_LIMIT_MS = 0

export async function enrichPhoneNimbusLookup(params: EnrichPhoneParams): Promise<string | null> {
  await rateLimitProvider('nimbusLookup', NIMBUS_LOOKUP_RATE_LIMIT_MS)

  const url = `${NIMBUS_LOOKUP_URL}?api=${NIMBUS_LOOKUP_AUTH}`

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: params.email,
      jobTitle: params.jobTitle ?? '',
    }),
  })

  if (!response.ok) {
    throw new Error(`Nimbus Lookup returned ${response.status}`)
  }

  const data = (await response.json()) as { number: number; countryCode: string }

  if (!data.number && !data.countryCode) return null

  const countryCode = data.countryCode ? `+${data.countryCode.replace(/^\+/, '')} ` : ''
  const number = data.number ? String(data.number) : ''
  return `${countryCode}${number}`.trim() || null
}
