import { describe, it, expect } from 'vitest'
import { parseCsv, isValidEmail } from './csvParser'
import { isValidCountryCode } from './countryCodes'

describe('isValidEmail', () => {
  it('should return true for valid email addresses', () => {
    expect(isValidEmail('test@example.com')).toBe(true)
    expect(isValidEmail('user.name@domain.co.uk')).toBe(true)
    expect(isValidEmail('first.last+tag@example.org')).toBe(true)
    expect(isValidEmail('123@456.com')).toBe(true)
  })

  it('should return false for invalid email addresses', () => {
    expect(isValidEmail('')).toBe(false)
    expect(isValidEmail('invalid')).toBe(false)
    expect(isValidEmail('test@')).toBe(false)
    expect(isValidEmail('@example.com')).toBe(false)
    expect(isValidEmail('test.example.com')).toBe(false)
    expect(isValidEmail('test@.com')).toBe(false)
    expect(isValidEmail('test@example')).toBe(false)
  })
})

describe('parseCsv', () => {
  it('should throw error for empty content', () => {
    expect(() => parseCsv('')).toThrow('CSV content cannot be empty')
    expect(() => parseCsv('   ')).toThrow('CSV content cannot be empty')
  })

  it('should throw error for CSV with only headers', () => {
    const csv = 'firstName,lastName,email'
    expect(() => parseCsv(csv)).toThrow('CSV file appears to be empty or contains no valid data')
  })

  it('should throw error for malformed CSV content', () => {
    const malformedCsv = `firstName,lastName,email
"John,Doe,john@example.com,extra"field`
    expect(() => parseCsv(malformedCsv)).toThrow('CSV parsing failed')
  })

  it('should throw error for CSV with mismatched field count', () => {
    const mismatchedCsv = `firstName,lastName,email
John,Doe,john@example.com,ExtraField,AnotherExtra
Jane,Smith`
    expect(() => parseCsv(mismatchedCsv)).toThrow('CSV parsing failed')
  })

  it('should throw error for CSV with critical delimiter issues', () => {
    const noDelimiterCsv = `firstName lastName email
John Doe john@example.com`
    expect(() => parseCsv(noDelimiterCsv)).toThrow()
  })

  it('should parse valid CSV with all required fields', () => {
    const csv = `firstName,lastName,email,jobTitle,countryCode,companyName,phoneNumber,yearsInRole,linkedinUrl
John,Doe,john.doe@example.com,Developer,US,Tech Corp,+1-555-1234,5,https://linkedin.com/in/johndoe`

    const result = parseCsv(csv)

    expect(result).toHaveLength(1)
    expect(result[0]).toEqual({
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      jobTitle: 'Developer',
      countryCode: 'US',
      companyName: 'Tech Corp',
      phoneNumber: '+1-555-1234',
      yearsInRole: 5,
      linkedinUrl: 'https://linkedin.com/in/johndoe',
      isValid: true,
      errors: [],
      rowIndex: 2,
    })
  })

  it('should handle missing required fields and mark as invalid', () => {
    const csv = `firstName,lastName,email
,Smith,john@example.com
John,,john@example.com
John,Smith,`

    const result = parseCsv(csv)

    expect(result).toHaveLength(3)

    expect(result[0].isValid).toBe(false)
    expect(result[0].errors).toContain('First name is required')

    expect(result[1].isValid).toBe(false)
    expect(result[1].errors).toContain('Last name is required')

    expect(result[2].isValid).toBe(false)
    expect(result[2].errors).toContain('Email is required')
  })

  it('should validate email format', () => {
    const csv = `firstName,lastName,email
John,Doe,invalid-email
Jane,Smith,jane@example.com`

    const result = parseCsv(csv)

    expect(result).toHaveLength(2)
    expect(result[0].isValid).toBe(false)
    expect(result[0].errors).toContain('Invalid email format')
    expect(result[1].isValid).toBe(true)
  })

  it('should handle CSV with quoted values', () => {
    const csv = `firstName,lastName,email,jobTitle
"John","Doe","john.doe@example.com","Software Engineer"`

    const result = parseCsv(csv)

    expect(result).toHaveLength(1)
    expect(result[0].firstName).toBe('John')
    expect(result[0].lastName).toBe('Doe')
    expect(result[0].email).toBe('john.doe@example.com')
    expect(result[0].jobTitle).toBe('Software Engineer')
  })

  it('should skip empty rows', () => {
    const csv = `firstName,lastName,email
John,Doe,john@example.com
,,
Jane,Smith,jane@example.com`

    const result = parseCsv(csv)

    expect(result).toHaveLength(2)
    expect(result[0].firstName).toBe('John')
    expect(result[1].firstName).toBe('Jane')
  })

  it('should handle case-insensitive headers', () => {
    const csv = `FIRSTNAME,LASTNAME,EMAIL,JOBTITLE,COUNTRYCODE,COMPANYNAME,PHONENUMBER,YEARSINROLE,LINKEDINURL
John,Doe,john@example.com,Developer,US,Tech Corp,+1-555-1234,5,https://linkedin.com/in/johndoe`

    const result = parseCsv(csv)

    expect(result).toHaveLength(1)
    expect(result[0].firstName).toBe('John')
    expect(result[0].lastName).toBe('Doe')
    expect(result[0].email).toBe('john@example.com')
    expect(result[0].jobTitle).toBe('Developer')
  })

  it('should handle missing optional fields', () => {
    const csv = `firstName,lastName,email,jobTitle,countryCode
John,Doe,john@example.com,,`

    const result = parseCsv(csv)

    expect(result).toHaveLength(1)
    expect(result[0].jobTitle).toBeUndefined()
    expect(result[0].countryCode).toBeUndefined()
    expect(result[0].isValid).toBe(true)
  })

  it('should preserve row index correctly', () => {
    const csv = `firstName,lastName,email
John,Doe,john@example.com
Jane,Smith,jane@example.com
Bob,Johnson,bob@example.com`

    const result = parseCsv(csv)

    expect(result).toHaveLength(3)
    expect(result[0].rowIndex).toBe(2)
    expect(result[1].rowIndex).toBe(3)
    expect(result[2].rowIndex).toBe(4)
  })

  it('should handle multiple validation errors per lead', () => {
    const csv = `firstName,lastName,email
 , ,invalid-email`

    const result = parseCsv(csv)

    expect(result).toHaveLength(1)
    expect(result[0].isValid).toBe(false)
    expect(result[0].errors).toHaveLength(3)
    expect(result[0].errors).toContain('First name is required')
    expect(result[0].errors).toContain('Last name is required')
    expect(result[0].errors).toContain('Invalid email format')
  })

  it('should handle extra columns not in header mapping', () => {
    const csv = `firstName,lastName,email,unknownColumn
John,Doe,john@example.com,someValue`

    const result = parseCsv(csv)

    expect(result).toHaveLength(1)
    expect(result[0].firstName).toBe('John')
    expect(result[0].lastName).toBe('Doe')
    expect(result[0].email).toBe('john@example.com')
    expect(result[0].isValid).toBe(true)
  })

  it('should handle mixed valid and invalid leads', () => {
    const csv = `firstName,lastName,email
John,Doe,john@example.com
,Smith,invalid-email
Jane,Johnson,jane@example.com`

    const result = parseCsv(csv)

    expect(result).toHaveLength(3)
    expect(result[0].isValid).toBe(true)
    expect(result[1].isValid).toBe(false)
    expect(result[1].errors).toContain('First name is required')
    expect(result[1].errors).toContain('Invalid email format')
    expect(result[2].isValid).toBe(true)
  })

  it('should handle whitespace in fields', () => {
    const csv = `firstName,lastName,email
 John , Doe , john@example.com `

    const result = parseCsv(csv)

    expect(result).toHaveLength(1)
    expect(result[0].firstName).toBe('John')
    expect(result[0].lastName).toBe('Doe')
    expect(result[0].email).toBe('john@example.com')
    expect(result[0].isValid).toBe(true)
  })
})

describe('isValidCountryCode', () => {
  it('should return true for valid ISO 3166-1 alpha-2 codes', () => {
    expect(isValidCountryCode('US')).toBe(true)
    expect(isValidCountryCode('ES')).toBe(true)
    expect(isValidCountryCode('FR')).toBe(true)
    expect(isValidCountryCode('GB')).toBe(true)
    expect(isValidCountryCode('JP')).toBe(true)
    expect(isValidCountryCode('TV')).toBe(true)
    expect(isValidCountryCode('PK')).toBe(true)
    expect(isValidCountryCode('SM')).toBe(true)
    expect(isValidCountryCode('HR')).toBe(true)
    expect(isValidCountryCode('KP')).toBe(true)
  })

  it('should handle lowercase input', () => {
    expect(isValidCountryCode('us')).toBe(true)
    expect(isValidCountryCode('es')).toBe(true)
    expect(isValidCountryCode('fr')).toBe(true)
  })

  it('should return false for invalid codes', () => {
    expect(isValidCountryCode('XXX')).toBe(false)
    expect(isValidCountryCode('12')).toBe(false)
    expect(isValidCountryCode('ZZ')).toBe(false)
    expect(isValidCountryCode('USA')).toBe(false)
    expect(isValidCountryCode('')).toBe(false)
    expect(isValidCountryCode('AB')).toBe(false)
  })
})

describe('parseCsv country code validation', () => {
  it('should accept valid country codes', () => {
    const csv = `firstName,lastName,email,countryCode
John,Doe,john@example.com,US
Jane,Smith,jane@example.com,ES`

    const result = parseCsv(csv)

    expect(result).toHaveLength(2)
    expect(result[0].isValid).toBe(true)
    expect(result[1].isValid).toBe(true)
  })

  it('should accept lowercase valid country codes', () => {
    const csv = `firstName,lastName,email,countryCode
John,Doe,john@example.com,us`

    const result = parseCsv(csv)

    expect(result).toHaveLength(1)
    expect(result[0].isValid).toBe(true)
  })

  it('should reject invalid country codes', () => {
    const csv = `firstName,lastName,email,countryCode
John,Doe,john@example.com,XXX
Jane,Smith,jane@example.com,12
Bob,Johnson,bob@example.com,ZZ`

    const result = parseCsv(csv)

    expect(result).toHaveLength(3)
    expect(result[0].isValid).toBe(false)
    expect(result[0].errors).toContain('Invalid country code: "XXX"')
    expect(result[1].isValid).toBe(false)
    expect(result[1].errors).toContain('Invalid country code: "12"')
    expect(result[2].isValid).toBe(false)
    expect(result[2].errors).toContain('Invalid country code: "ZZ"')
  })

  it('should accept empty country code as optional field', () => {
    const csv = `firstName,lastName,email,countryCode
John,Doe,john@example.com,`

    const result = parseCsv(csv)

    expect(result).toHaveLength(1)
    expect(result[0].isValid).toBe(true)
    expect(result[0].countryCode).toBeUndefined()
  })

  it('should accumulate country code errors with other errors', () => {
    const csv = `firstName,lastName,email,countryCode
,Smith,invalid-email,XXX`

    const result = parseCsv(csv)

    expect(result).toHaveLength(1)
    expect(result[0].isValid).toBe(false)
    expect(result[0].errors).toContain('First name is required')
    expect(result[0].errors).toContain('Invalid email format')
    expect(result[0].errors).toContain('Invalid country code: "XXX"')
  })
})

describe('parseCsv new field handling', () => {
  it('should parse phoneNumber from CSV', () => {
    const csv = `firstName,lastName,email,phoneNumber
John,Doe,john@example.com,+1-555-1234`

    const result = parseCsv(csv)

    expect(result).toHaveLength(1)
    expect(result[0].phoneNumber).toBe('+1-555-1234')
    expect(result[0].isValid).toBe(true)
  })

  it('should parse yearsInRole as number from CSV', () => {
    const csv = `firstName,lastName,email,yearsInRole
John,Doe,john@example.com,7`

    const result = parseCsv(csv)

    expect(result).toHaveLength(1)
    expect(result[0].yearsInRole).toBe(7)
    expect(typeof result[0].yearsInRole).toBe('number')
    expect(result[0].isValid).toBe(true)
  })

  it('should parse linkedinUrl from CSV', () => {
    const csv = `firstName,lastName,email,linkedinUrl
John,Doe,john@example.com,https://linkedin.com/in/johndoe`

    const result = parseCsv(csv)

    expect(result).toHaveLength(1)
    expect(result[0].linkedinUrl).toBe('https://linkedin.com/in/johndoe')
    expect(result[0].isValid).toBe(true)
  })

  it('should leave new fields as undefined when missing', () => {
    const csv = `firstName,lastName,email
John,Doe,john@example.com`

    const result = parseCsv(csv)

    expect(result).toHaveLength(1)
    expect(result[0].phoneNumber).toBeUndefined()
    expect(result[0].yearsInRole).toBeUndefined()
    expect(result[0].linkedinUrl).toBeUndefined()
  })
})
