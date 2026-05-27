export type LeadsEnrichPhoneInput = {
  leadIds: number[]
}

export type LeadsEnrichPhoneOutput = {
  success: boolean
  enrichedCount: number
  noDataCount: number
  skippedCount: number
  errors: Array<{
    leadId: number
    leadName: string
    error: string
  }>
}
