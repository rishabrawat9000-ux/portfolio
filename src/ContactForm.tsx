import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import './ContactForm.css'
import './ContactFormSteps.css'

type SubmissionState = 'idle' | 'submitting' | 'success' | 'error'
type FormStep = 1 | 2 | 3 | 4
type ContactFormValues = {
  name: string
  email: string
  subject: string
  message: string
  reason: string
}

const formSteps = [
  { number: 1, title: 'Details' },
  { number: 2, title: 'Message' },
  { number: 3, title: 'Reason' },
  { number: 4, title: 'Confirm' },
] as const

const contactReasons = [
  'Recruitment / Job Opportunity',
  'Project / Business Collaboration',
  'Technical / Research Discussion',
  'General Inquiry / Networking',
]

const contactLinks = [
  ['GitHub', 'https://github.com/rishabrawat9000-ux'],
  ['LinkedIn', 'https://www.linkedin.com/in/rishabrawat9000'],
  ['Direct email', 'mailto:rishab420rawat@gmail.com'],
]

function Arrow() {
  return <span aria-hidden="true">↗</span>
}

function isFormSubmitResponse(
  value: unknown,
): value is { success?: string | boolean, message?: string } {
  if (typeof value !== 'object' || value === null) return false
  const response = value as Record<string, unknown>
  return (
    (response.success === undefined ||
      typeof response.success === 'boolean' ||
      typeof response.success === 'string') &&
    (response.message === undefined || typeof response.message === 'string')
  )
}

export default function ContactForm() {
  const formRef = useRef<HTMLFormElement>(null)
  const [state, setState] = useState<SubmissionState>('idle')
  const [notice, setNotice] = useState('')
  const [step, setStep] = useState<FormStep>(1)
  const [honeypot, setHoneypot] = useState('')
  const [values, setValues] = useState<ContactFormValues>({
    name: '',
    email: '',
    subject: '',
    message: '',
    reason: '',
  })

  function moveToStep(nextStep: FormStep) {
    setStep(nextStep)
    if (state === 'error') setState('idle')
    setNotice('')
  }

  function continueForm() {
    const form = formRef.current
    const currentPanel = form?.querySelector<HTMLElement>(`[data-form-step="${step}"]`)
    const fields = currentPanel?.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input, textarea')
    const invalidField = Array.from(fields ?? []).find(field => !field.checkValidity())

    if (invalidField) {
      invalidField.reportValidity()
      invalidField.focus()
      return
    }

    moveToStep((step + 1) as FormStep)
  }

  async function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (state === 'submitting' || state === 'success') return
    if (step < 4) {
      continueForm()
      return
    }

    if (honeypot.trim()) {
      setState('success')
      return
    }

    setState('submitting')
    setNotice('')
    try {
      const payload = new URLSearchParams({
        _honey: honeypot,
        _subject: 'New portfolio contact message',
        _template: 'table',
        _replyto: values.email,
        ...values,
      })
      const response = await fetch('https://formsubmit.co/ajax/rishab420rawat@gmail.com', {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: payload,
      })

      const responseBody = await response.text()
      let result: { success?: string | boolean, message?: string }
      try {
        const parsed: unknown = JSON.parse(responseBody)
        if (!isFormSubmitResponse(parsed)) throw new Error('Invalid FormSubmit response')
        result = parsed
      } catch {
        throw new Error(
          response.ok
            ? 'FormSubmit returned an unreadable response. Verify that the recipient email has been activated with FormSubmit.'
            : `FormSubmit returned HTTP ${response.status}. Please try again later.`,
        )
      }
      if (!response.ok || (result.success !== true && result.success !== 'true')) throw new Error(result.message || 'Unable to send message')
      setState('success')
      setNotice('Thanks — your message is on its way.')
    } catch (error) {
      setState('error')
      setNotice(
        error instanceof TypeError
          ? 'Could not reach FormSubmit. Check the hosted site’s network/CSP settings, then try again or email me directly.'
          : error instanceof Error
            ? error.message
            : 'Message could not be sent. Please try again or email me directly.',
      )
    }
  }

  return (
    <section id="contact" className="connect-section shell-section section-block" aria-labelledby="connect-title">
      <div className="connect-section__intro">
        <div className="section-label"><span>06</span> CONTACT / NEXT NODE</div>
        <h2 id="connect-title">Open to ideas, opportunities, and <em>meaningful collaborations.</em></h2>
        <p>Have an opportunity, project idea, or feedback? I&apos;d love to hear from you. Feel free to reach out.</p>
        <p className="connect-section__availability"><i /> Open to internship opportunities, collaborations, and interesting projects.</p>
      </div>

      <form ref={formRef} className="connect-form connect-form--steps" onSubmit={submitForm} noValidate>
        <input
          type="text"
          name="_honey"
          className="connect-form__honeypot"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          value={honeypot}
          onChange={event => setHoneypot(event.currentTarget.value)}
        />
        <ol className="connect-form__progress" aria-label="Contact form progress">
          {formSteps.map(({ number, title }) => (
            <li
              key={number}
              className={number === step ? 'is-current' : number < step ? 'is-complete' : ''}
              aria-current={number === step ? 'step' : undefined}
            >
              <span aria-hidden="true">{number < step ? '✓' : number}</span>
              <small>{title}</small>
            </li>
          ))}
        </ol>

        <div className="connect-form__step-heading">
          <span>STEP 0{step} / 04</span>
          <h3>{step === 1 ? 'Let’s start with you.' : step === 2 ? 'What’s on your mind?' : step === 3 ? 'What brings you here?' : 'Review your message.'}</h3>
          <p>{step === 1 ? 'Share your name and the best email to reach you.' : step === 2 ? 'Add a subject and a few details.' : step === 3 ? 'Select the option that best describes you.' : 'Make sure everything looks right before sending.'}</p>
        </div>

        <div className="connect-form__step-panel" data-form-step="1" hidden={step !== 1}>
          <div className="connect-form__row">
            <label>
              <span>Name <b>*</b></span>
              <input name="name" type="text" autoComplete="name" required value={values.name} onChange={event => setValues({ ...values, name: event.currentTarget.value })} placeholder="Your name" />
            </label>
            <label>
              <span>Email address <b>*</b></span>
              <input name="email" type="email" autoComplete="email" required value={values.email} onChange={event => setValues({ ...values, email: event.currentTarget.value })} placeholder="you@example.com" />
            </label>
          </div>
        </div>

        <div className="connect-form__step-panel" data-form-step="2" hidden={step !== 2}>
          <label>
            <span>Subject <small>optional</small></span>
            <input name="subject" type="text" value={values.subject} onChange={event => setValues({ ...values, subject: event.currentTarget.value })} placeholder="What would you like to discuss?" />
          </label>
          <label>
            <span>Message <b>*</b></span>
            <textarea name="message" required rows={6} value={values.message} onChange={event => setValues({ ...values, message: event.currentTarget.value })} placeholder="Tell me a little about it..." />
          </label>
        </div>

        <fieldset className="connect-form__step-panel connect-form__reason" data-form-step="3" hidden={step !== 3}>
          <legend className="connect-form__visually-hidden">What’s bringing you here?</legend>
          <div className="connect-form__reason-options">
            {contactReasons.map(reason => (
              <label className="connect-form__reason-option" key={reason}>
                <input type="radio" name="reason" value={reason} required checked={values.reason === reason} onChange={event => setValues({ ...values, reason: event.currentTarget.value })} />
                <span>{reason}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="connect-form__step-panel connect-form__review" data-form-step="4" hidden={step !== 4}>
          <div><span>Name</span><strong>{values.name}</strong><button type="button" onClick={() => moveToStep(1)}>Edit</button></div>
          <div><span>Email</span><strong>{values.email}</strong><button type="button" onClick={() => moveToStep(1)}>Edit</button></div>
          <div><span>Subject</span><strong>{values.subject || 'No subject provided'}</strong><button type="button" onClick={() => moveToStep(2)}>Edit</button></div>
          <div><span>Message</span><p>{values.message}</p><button type="button" onClick={() => moveToStep(2)}>Edit</button></div>
          <div><span>Reason for reaching out</span><strong>{values.reason}</strong><button type="button" onClick={() => moveToStep(3)}>Edit</button></div>
        </div>

        <div className="connect-form__footer">
          {step > 1 && state !== 'success' && (
            <button className="connect-form__back" type="button" onClick={() => moveToStep((step - 1) as FormStep)}>
              Back
            </button>
          )}
          {state === 'success' ? (
            <button className="connect-form__submit" type="button" disabled>
              Message sent <Arrow />
            </button>
          ) : step < 4 ? (
            <button className="connect-form__submit" type="button" onClick={continueForm}>
              Continue <Arrow />
            </button>
          ) : (
            <button className="connect-form__submit" type="submit" disabled={state === 'submitting'}>
              {state === 'submitting' ? 'Sending…' : state === 'error' ? 'Try again' : 'Send message'} <Arrow />
            </button>
          )}
        </div>
        <p className={`connect-form__notice connect-form__notice--${state}`} role={state === 'error' ? 'alert' : 'status'} aria-live="polite">
          {(state === 'success' || state === 'error') && notice}
        </p>
      </form>

      <div className="connect-section__links" aria-label="Contact links">
        {contactLinks.map(([label, href]) => <a key={label} href={href} target={label === 'Direct email' ? undefined : '_blank'} rel={label === 'Direct email' ? undefined : 'noreferrer'}>{label} <Arrow /></a>)}
      </div>
    </section>
  )
}
