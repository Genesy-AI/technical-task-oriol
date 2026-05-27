import { proxyActivities } from '@temporalio/workflow'
import type * as activities from './activities'

const { verifyEmail } = proxyActivities<typeof activities>({
  startToCloseTimeout: '30 seconds',
  retry: {
    maximumAttempts: 3,
  },
})

const { enrichPhoneOrionConnect } = proxyActivities<typeof activities>({
  startToCloseTimeout: '15 seconds',
  retry: {
    maximumAttempts: 3,
    initialInterval: '1 second',
    backoffCoefficient: 2,
  },
})

const { enrichPhoneAstraDialer } = proxyActivities<typeof activities>({
  startToCloseTimeout: '5 seconds',
  retry: {
    maximumAttempts: 3,
    initialInterval: '500 milliseconds',
    backoffCoefficient: 2,
  },
})

const { enrichPhoneNimbusLookup } = proxyActivities<typeof activities>({
  startToCloseTimeout: '10 seconds',
  retry: {
    maximumAttempts: 3,
    initialInterval: '1 second',
    backoffCoefficient: 2,
  },
})

export async function verifyEmailWorkflow(email: string): Promise<boolean> {
  return await verifyEmail(email)
}

export interface EnrichPhoneWorkflowParams {
  fullName: string
  companyName?: string | null
  email: string
  jobTitle?: string | null
}

export async function enrichPhoneWorkflow(params: EnrichPhoneWorkflowParams): Promise<string | null> {
  const phone = await enrichPhoneOrionConnect(params)
  if (phone) return phone

  const astraPhone = await enrichPhoneAstraDialer(params)
  if (astraPhone) return astraPhone

  const nimbusPhone = await enrichPhoneNimbusLookup(params)
  if (nimbusPhone) return nimbusPhone

  return null
}
