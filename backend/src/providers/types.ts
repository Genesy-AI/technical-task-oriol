export interface EnrichPhoneParams {
  fullName: string
  companyName?: string | null
  email: string
  jobTitle?: string | null
}

export interface PhoneProvider {
  name: string
  enrich(params: EnrichPhoneParams): Promise<string | null>
}

export type EnrichmentStatus = 'completed' | 'no_data' | 'failed'
