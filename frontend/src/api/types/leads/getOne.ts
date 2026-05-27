export type LeadsGetOneInput = {
  id: number
}

export type LeadsGetOneOutput = {
  id: number
  firstName: string
  email: string
  lastName: string | null
  jobTitle: string | null
  countryCode: string | null
  companyName: string | null
  phoneNumber: string | null
  yearsInRole: number | null
  linkedinUrl: string | null
}
