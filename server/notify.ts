import { business, canonicalService, services } from '../src/catalogue.ts'
import type { Fields } from '../src/enquiry.ts'

export interface MailConfig {
  RESEND_API_KEY?: string
  ENQUIRY_FROM?: string
  ENQUIRY_TO?: string
}

// The browser can never choose the sender, recipient or subject. Keep provider
// responses and contact information out of logs and public API responses.
export async function notify(config: MailConfig, id: string, fields: Fields) {
  const service = services.find((s) => s.slug === canonicalService(fields.service))
  if (!config.RESEND_API_KEY || !service) return false
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + config.RESEND_API_KEY,
        'Content-Type': 'application/json',
        'Idempotency-Key': 'enquiry-' + id,
      },
      signal: AbortSignal.timeout(7000),
      body: JSON.stringify({
        from: config.ENQUIRY_FROM || 'Kevalyn Tech <onboarding@resend.dev>',
        to: [config.ENQUIRY_TO || business.email],
        reply_to: fields.email,
        subject: 'New enquiry — ' + service.name,
        text: [
          'New Kevalyn Tech enquiry',
          '',
          'Service: ' + service.name,
          'Name: ' + fields.name,
          'Email: ' + fields.email,
          'Phone: ' + (fields.phone || 'Not provided'),
          '',
          'Project description',
          fields.message,
          '',
          'Reference: ' + id,
        ].join('\n'),
      }),
    })
    if (!response.ok) return false
    const receipt = (await response.json()) as { id?: string }
    return Boolean(receipt.id)
  } catch {
    return false
  }
}
