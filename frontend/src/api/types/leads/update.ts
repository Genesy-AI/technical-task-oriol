export type LeadsUpdateInput = {
  id: number
  firstName: string
  email: string
  jobTitle?: string | null
  countryCode?: string | null
  companyName?: string | null
  phoneNumber?: string | null
  yearsInRole?: number | null
  linkedinUrl?: string | null
}

export type LeadsUpdateOutput = void
