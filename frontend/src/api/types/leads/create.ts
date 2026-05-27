export type LeadsCreateInput = {
  firstName: string
  lastName: string
  email: string
  jobTitle?: string
  countryCode?: string
  companyName?: string
  phoneNumber?: string
  yearsInRole?: number
  linkedinUrl?: string
}

export type LeadsCreateOutput = {
  id: number
  firstName: string
  email: string
  jobTitle: string | null
  countryCode: string | null
  companyName: string | null
  phoneNumber: string | null
  yearsInRole: number | null
  linkedinUrl: string | null
}
