import { useRef, useState, useEffect, useLayoutEffect, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowUpRight, CheckCircle2, ChevronDown, LoaderCircle } from 'lucide-react'
import { canonicalService, services } from './catalogue'
import { validate, limits, type Errors, type Fields } from './enquiry'
import { Contacts, Eyebrow } from './shared'

type Phase = 'idle' | 'pending' | 'success' | 'failure'
const fieldNames = ['name', 'email', 'phone', 'service', 'message'] as const
const labels: Fields = {
  name: 'Your name',
  email: 'Email',
  phone: 'Phone',
  service: 'Service',
  message: 'Project description',
}
function EnquiryForm({ service }: { service: string }) {
  const [phase, setPhase] = useState<Phase>('idle')
  const [errors, setErrors] = useState<Errors>({})
  const [message, setMessage] = useState('')
  const attempt = useRef({ body: '', id: '' })
  const busy = useRef(false)
  const choice = useRef<HTMLSelectElement>(null)
  // The pre-rendered contact form is shared by all query strings.
  useLayoutEffect(() => {
    if (choice.current && !choice.current.value) choice.current.value = service
  }, [service])
  const confirmation = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (phase === 'success') confirmation.current?.focus()
  }, [phase])
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    if (busy.current) return
    const { fields, errors } = validate(Object.fromEntries(new FormData(form)))
    function invalid(data: Errors) {
      setErrors(data)
      setPhase('idle')
      const key = fieldNames.find((k) => data[k])
      requestAnimationFrame(() => form.querySelector<HTMLElement>('[name="' + key + '"]')?.focus())
    }
    if (Object.keys(errors).length) {
      invalid(errors)
      return
    }
    busy.current = true
    setErrors({})
    setPhase('pending')
    try {
      const body = JSON.stringify(fields)
      if (attempt.current.body !== body) attempt.current = { id: crypto.randomUUID(), body }
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': attempt.current.id },
        body,
        signal: AbortSignal.timeout(15000),
      })
      const data = await response.json()
      if (response.status === 422 && data.errors) {
        invalid(data.errors)
        return
      }
      if (response.ok && data.accepted === true) {
        setPhase('success')
        return
      }
      if (response.status === 429) {
        setMessage('Too many attempts. Please try later or use our email address.')
        setPhase('failure')
        return
      }
      throw new Error('Unconfirmed')
    } catch {
      setMessage(
        'We couldn’t confirm your enquiry. Your details are still here. Please retry or email us.',
      )
      setPhase('failure')
    } finally {
      busy.current = false
    }
  }
  if (phase === 'success')
    return (
      <section className="success" role="status">
        <CheckCircle2 size={54} />
        <h2 tabIndex={-1} ref={confirmation}>
          Enquiry received.
        </h2>
        <p>
          Thank you for sharing your project. Our team will review the details and follow up by email.
        </p>
        <button
          className="text-link"
          onClick={() => {
            attempt.current = { body: '', id: '' }
            setPhase('idle')
          }}
        >
          Send another enquiry <ArrowUpRight />
        </button>
      </section>
    )
  const pending = phase === 'pending'
  return (
    <form method="post" action="/api/contact" noValidate onSubmit={submit} aria-busy={pending}>
      <noscript>Enable JavaScript to submit the form or use the email address on this page.</noscript>
      <fieldset disabled={pending} className="grid sm:grid-cols-2 gap-6">
        {fieldNames.map((name) => {
          const props = {
            name,
            id: name,
            maxLength: limits[name],
            required: name !== 'phone',
            'aria-invalid': !!errors[name],
            'aria-describedby': errors[name] ? name + '-error' : undefined,
            onChange: () => {
              if (errors[name]) setErrors({ ...errors, [name]: undefined })
            },
          }
          return (
            <div key={name} className={name === 'message' ? 'sm:col-span-2' : ''}>
              <label htmlFor={name}>
                {labels[name]}
                {name === 'phone' && <span> (optional)</span>}
              </label>
              {name === 'service' ? (
                <div className="select-container">
                  <select {...props} ref={choice} defaultValue={service}>
                    <option value="">Select a service</option>
                    {services.map((s) => (
                      <option key={s.slug} value={s.slug}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={17} />
                </div>
              ) : name === 'message' ? (
                <textarea {...props} rows={5} placeholder="What would you like to build or improve?" />
              ) : (
                <input
                  {...props}
                  type={name === 'email' ? 'email' : name === 'phone' ? 'tel' : 'text'}
                  autoComplete={name === 'phone' ? 'tel' : name}
                />
              )}
              {errors[name] && (
                <span className="field-error" role="alert" id={name + '-error'}>
                  {errors[name]}
                </span>
              )}
            </div>
          )
        })}
      </fieldset>
      {phase === 'failure' && (
        <p className="form-error" role="alert">
          {message}
        </p>
      )}
      <button disabled={pending} className="pill" type="submit">
        {pending ? 'Sending…' : phase === 'failure' ? 'Try again' : 'Send enquiry'}
        {pending ? <LoaderCircle className="animate-spin" /> : <ArrowUpRight />}
      </button>
    </form>
  )
}
export function Contact() {
  const [params] = useSearchParams()
  const selected = services.find((s) => s.slug === canonicalService(params.get('service')))?.slug || ''
  return (
    <section className="section wrap contact-grid">
      <div className="page-heading">
        <Eyebrow>Contact</Eyebrow>
        <h1>
          Let’s <em>talk.</em>
        </h1>
        <p>Tell us about your project. Choose the service that comes closest to what you need.</p>
      </div>
      <EnquiryForm key={selected} service={selected} />
      <div className="contact-links">
        <Contacts />
      </div>
    </section>
  )
}
