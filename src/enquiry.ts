import { canonicalService, services } from './catalogue.ts'

export const limits = { name: 100, email: 254, phone: 30, service: 60, message: 2500 }
export type Fields = Record<keyof typeof limits, string>
export type Errors = Partial<Fields>
export const emptyFields: Fields = { name: '', email: '', phone: '', service: '', message: '' }
export function validate(input: unknown) {
  const fields = { ...emptyFields }
  const errors: Errors = {}
  const data = (typeof input === 'object' && input !== null ? input : {}) as Record<string, unknown>
  for (const key of Object.keys(fields) as (keyof Fields)[]) {
    const value = data[key]
    if (typeof value === 'string') fields[key] = value.trim()
    else if (value !== undefined) errors[key] = 'Enter text in this field.'
    if (fields[key].length > limits[key]) errors[key] = 'Use up to ' + limits[key] + ' characters.'
  }
  if (!fields.name || /[\r\n]/.test(fields.name)) errors.name = 'Enter your name.'
  if (!/^[^\s@<>,;"]+@[^\s@.<>,;"]+(?:\.[^\s@.<>,;"]+)+$/.test(fields.email))
    errors.email = 'Enter a valid email address.'
  if (
    fields.phone &&
    (!/^\+?[\d ().-]+$/.test(fields.phone) || !/^\d{7,15}$/.test(fields.phone.replace(/\D/g, '')))
  )
    errors.phone = 'Use a phone number with 7 to 15 digits.'
  fields.service = canonicalService(fields.service) ?? ''
  if (!services.some((s) => s.slug === fields.service)) errors.service = 'Choose a service.'
  if (fields.message.length < 10) errors.message = 'Describe your project in at least 10 characters.'
  return { fields, errors }
}

export const isRequestId = (key: string) => /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(key)
