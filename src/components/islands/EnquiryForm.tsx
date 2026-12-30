/**
 * Appointment enquiry form.
 *
 * - Collects only what is needed to start a conversation — never clinical
 *   history — and says so plainly.
 * - Validates accessibly: inline messages, aria-invalid and an error summary.
 * - Submits as JSON to a configurable endpoint (PUBLIC_FORM_ENDPOINT).
 *   With no endpoint configured it shows an honest "not connected" message
 *   and never pretends a message was sent.
 */
import { useEffect, useId, useRef, useState, type SubmitEvent, type ReactNode } from 'react';
import './EnquiryForm.css';

interface ServiceOption {
  value: string;
  label: string;
}

interface Props {
  endpoint: string;
  services: ServiceOption[];
  /** Pre-selected service slug (from ?service=). */
  defaultService?: string;
  fallbackEmail?: string | null;
}

type Status = 'idle' | 'submitting' | 'success' | 'error' | 'unconfigured';

interface Values {
  name: string;
  email: string;
  phone: string;
  contactMethod: 'email' | 'phone';
  forWhom: string;
  service: string;
  availability: string;
  message: string;
  consent: boolean;
  company: string; // honeypot
}

type Errors = Partial<Record<keyof Values, string>>;

const MESSAGE_LIMIT = 600;

function validate(v: Values): Errors {
  const errors: Errors = {};
  if (v.name.trim().length < 2) errors.name = 'Please tell us your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) errors.email = 'Please enter a valid email address, like name@example.com.';
  if (v.contactMethod === 'phone' && v.phone.replace(/[^\d]/g, '').length < 7)
    errors.phone = 'Please add a phone number so we can call you back.';
  if (v.phone && !/^[+\d][\d\s().-]{6,}$/.test(v.phone.trim())) errors.phone = 'Please check the phone number: digits, spaces and + only.';
  if (v.message.length > MESSAGE_LIMIT) errors.message = `Please keep your message under ${MESSAGE_LIMIT} characters.`;
  if (!v.consent) errors.consent = 'Please confirm you’re happy for us to contact you.';
  return errors;
}

export default function EnquiryForm({ endpoint, services, defaultService = '', fallbackEmail }: Props) {
  const uid = useId();
  const id = (name: string) => `${uid}-${name}`;
  const summaryRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  const [values, setValues] = useState<Values>({
    name: '',
    email: '',
    phone: '',
    contactMethod: 'email',
    forWhom: 'myself',
    service: defaultService,
    availability: '',
    message: '',
    consent: false,
    company: '',
  });

  // Pre-select a service from ?service= after hydration (the server can't know the query string).
  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get('service');
    if (fromUrl && services.some((s) => s.value === fromUrl)) setValues((v) => ({ ...v, service: fromUrl }));
  }, [services]);
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof Values, boolean>>>({});
  const [status, setStatus] = useState<Status>('idle');
  const [submitted, setSubmitted] = useState(false);

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    const next = { ...values, [key]: value };
    setValues(next);
    if (touched[key]) setErrors(validate(next));
  };

  const blur = (key: keyof Values) => {
    setTouched((t) => ({ ...t, [key]: true }));
    setErrors(validate(values));
  };

  const fieldError = (key: keyof Values) => (touched[key] ? errors[key] : undefined);

  async function onSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    setSubmitted(true);
    setTouched({ name: true, email: true, phone: true, message: true, consent: true });
    if (Object.keys(found).length) {
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    if (values.company) return; // bot

    if (!endpoint) {
      setStatus('unconfigured');
      requestAnimationFrame(() => statusRef.current?.focus());
      return;
    }

    setStatus('submitting');
    try {
      const { company: _honeypot, ...payload } = values;
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...payload, _subject: 'New enquiry: Quest Calm Therapy' }),
      });
      setStatus(res.ok ? 'success' : 'error');
    } catch {
      setStatus('error');
    }
    requestAnimationFrame(() => statusRef.current?.focus());
  }

  const errorList = Object.entries(errors) as [keyof Values, string][];

  if (status === 'success') {
    return (
      <div className="enquiry-status enquiry-status--success" ref={statusRef} tabIndex={-1} role="status">
        <span className="enquiry-status__mark" aria-hidden="true" />
        <h2>Thank you, {values.name.split(' ')[0]}.</h2>
        <p>
          Your enquiry has been received. Quest Calm will be in touch by {values.contactMethod === 'phone' ? 'phone' : 'email'} as soon as possible.
          Reaching out takes courage. Thank you for taking this step.
        </p>
      </div>
    );
  }

  return (
    <form className="enquiry" onSubmit={onSubmit} noValidate aria-describedby={id('privacy')}>
      {submitted && errorList.length > 0 && (
        <div className="enquiry__summary" ref={summaryRef} tabIndex={-1} role="alert">
          <p>Please check {errorList.length === 1 ? 'one detail' : `${errorList.length} details`} below:</p>
          <ul>
            {errorList.map(([key, msg]) => (
              <li key={key}>
                <a href={`#${id(key)}`}>{msg}</a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="enquiry__row">
        <Field id={id('name')} label="Your name" error={fieldError('name')} required>
          <input
            id={id('name')}
            name="name"
            autoComplete="name"
            value={values.name}
            onChange={(e) => set('name', e.target.value)}
            onBlur={() => blur('name')}
            aria-invalid={!!fieldError('name')}
            aria-describedby={fieldError('name') ? `${id('name')}-error` : undefined}
            required
          />
        </Field>
        <Field id={id('email')} label="Email address" error={fieldError('email')} required>
          <input
            id={id('email')}
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            value={values.email}
            onChange={(e) => set('email', e.target.value)}
            onBlur={() => blur('email')}
            aria-invalid={!!fieldError('email')}
            aria-describedby={fieldError('email') ? `${id('email')}-error` : undefined}
            required
          />
        </Field>
      </div>

      <div className="enquiry__row">
        <Field id={id('phone')} label="Phone number" hint={values.contactMethod === 'phone' ? 'Required for a call back' : 'Optional'} error={fieldError('phone')}>
          <input
            id={id('phone')}
            name="phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            value={values.phone}
            onChange={(e) => set('phone', e.target.value)}
            onBlur={() => blur('phone')}
            aria-invalid={!!fieldError('phone')}
            aria-describedby={`${id('phone')}-hint${fieldError('phone') ? ` ${id('phone')}-error` : ''}`}
          />
        </Field>
        <fieldset className="enquiry__field enquiry__choice-group">
          <legend className="enquiry__label">Preferred contact</legend>
          <div className="enquiry__pills">
            {(['email', 'phone'] as const).map((m) => (
              <label key={m} className="enquiry__pill">
                <input type="radio" name="contactMethod" value={m} checked={values.contactMethod === m} onChange={() => set('contactMethod', m)} />
                <span>{m === 'email' ? 'Email' : 'Phone call'}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="enquiry__row">
        <Field id={id('forWhom')} label="Who is the support for?">
          <select id={id('forWhom')} name="forWhom" value={values.forWhom} onChange={(e) => set('forWhom', e.target.value)}>
            <option value="myself">Myself</option>
            <option value="someone-else">Someone I care about</option>
            <option value="group">A church, organisation or group</option>
          </select>
        </Field>
        <Field id={id('service')} label="Area of interest" hint="Optional">
          <select
            id={id('service')}
            name="service"
            value={values.service}
            onChange={(e) => set('service', e.target.value)}
            aria-describedby={`${id('service')}-hint`}
          >
            <option value="">I’m not sure yet</option>
            {services.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field id={id('availability')} label="When are you usually available?" hint="Optional, for example weekday evenings">
        <input
          id={id('availability')}
          name="availability"
          value={values.availability}
          onChange={(e) => set('availability', e.target.value)}
          aria-describedby={`${id('availability')}-hint`}
        />
      </Field>

      <Field
        id={id('message')}
        label="Anything you’d like us to know?"
        hint="Optional. A sentence or two is plenty. Please don’t include medical history or other sensitive details here."
        error={fieldError('message')}
      >
        <textarea
          id={id('message')}
          name="message"
          rows={4}
          maxLength={MESSAGE_LIMIT + 50}
          value={values.message}
          onChange={(e) => set('message', e.target.value)}
          onBlur={() => blur('message')}
          aria-invalid={!!fieldError('message')}
          aria-describedby={`${id('message')}-hint ${id('message')}-count${fieldError('message') ? ` ${id('message')}-error` : ''}`}
        />
        <span className="enquiry__count" id={`${id('message')}-count`} aria-live="polite">
          {values.message.length > MESSAGE_LIMIT * 0.8 ? `${MESSAGE_LIMIT - values.message.length} characters left` : ''}
        </span>
      </Field>

      {/* Honeypot: hidden from people, tempting to bots. */}
      <div className="enquiry__trap" aria-hidden="true">
        <label>
          Company
          <input tabIndex={-1} autoComplete="off" name="company" value={values.company} onChange={(e) => set('company', e.target.value)} />
        </label>
      </div>

      <div className="enquiry__field">
        <label className="enquiry__consent">
          <input
            id={id('consent')}
            type="checkbox"
            name="consent"
            checked={values.consent}
            onChange={(e) => set('consent', e.target.checked)}
            aria-invalid={!!fieldError('consent')}
            aria-describedby={fieldError('consent') ? `${id('consent')}-error` : undefined}
          />
          <span className="enquiry__check" aria-hidden="true" />
          <span>
            I’m happy for Quest Calm Therapy to contact me about this enquiry. See the <a href="/privacy">privacy notice</a>.
          </span>
        </label>
        {fieldError('consent') && (
          <p className="enquiry__error" id={`${id('consent')}-error`}>
            {fieldError('consent')}
          </p>
        )}
      </div>

      <p className="enquiry__privacy" id={id('privacy')}>
        Your details are used only to respond to your enquiry. If you are in crisis or at risk of harm, please contact your local emergency services
        immediately. This form is not monitored around the clock.
      </p>

      <div className="enquiry__actions">
        <button type="submit" className="enquiry__submit" disabled={status === 'submitting'} data-cursor="Send">
          <span>{status === 'submitting' ? 'Sending…' : 'Send enquiry'}</span>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M4 10h11M11 5.5 15.5 10 11 14.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      <div ref={statusRef} tabIndex={-1} aria-live="assertive" className="enquiry__live">
        {status === 'unconfigured' && (
          <div className="enquiry-status enquiry-status--notice" role="alert">
            <h2>Online enquiries aren’t connected yet</h2>
            <p>
              Your message has <strong>not</strong> been sent. This form has not yet been linked to a delivery service.
              {fallbackEmail ? (
                <>
                  {' '}
                  Please email <a href={`mailto:${fallbackEmail}`}>{fallbackEmail}</a> instead.
                </>
              ) : (
                ' Please check back soon, or reach Quest Calm Therapy through another channel you already use.'
              )}
            </p>
          </div>
        )}
        {status === 'error' && (
          <div className="enquiry-status enquiry-status--notice" role="alert">
            <h2>Something went wrong</h2>
            <p>Your enquiry couldn’t be sent just now. Please check your connection and try again in a moment.</p>
          </div>
        )}
      </div>
    </form>
  );
}

function Field({
  id,
  label,
  hint,
  error,
  required,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={`enquiry__field${error ? ' has-error' : ''}`}>
      <label className="enquiry__label" htmlFor={id}>
        {label}
        {required && (
          <span className="enquiry__req" aria-hidden="true">
            {' '}
            *
          </span>
        )}
        {required && <span className="sr-only"> (required)</span>}
      </label>
      {hint && (
        <span className="enquiry__hint" id={`${id}-hint`}>
          {hint}
        </span>
      )}
      {children}
      {error && (
        <p className="enquiry__error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}
