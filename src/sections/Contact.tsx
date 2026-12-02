import { useId, useState, type FormEvent } from 'react';
import { BarChart3, Check, Copy, ExternalLink, Globe, Info, Loader2, Mail, MapPin, Phone, Send } from 'lucide-react';
import type { ContactLink } from '../types/portfolio';
import { usePortfolio } from '../hooks/usePortfolio';
import { useVisibleItems } from '../hooks/useVisibleItems';
import { useClipboard } from '../hooks/useClipboard';
import { SectionHeading } from '../components/ui/Display';
import { Github, Linkedin } from '../components/ui/BrandIcons';
import { Button } from '../components/ui/Button';
import { isValidEmail, safeUrl } from '../utils/url';

const ICONS = { linkedin: Linkedin, github: Github, report: BarChart3, email: Mail, phone: Phone, location: MapPin, website: Globe };

function phoneHref(raw: string): string | null {
  const digits = raw.replace(/[^\d+]/g, '');
  return digits ? safeUrl(`tel:${digits}`) : null;
}

function ContactCard({ c }: { c: ContactLink }) {
  const copy = useClipboard();
  const [copied, setCopied] = useState(false);
  const Icon = ICONS[c.kind] ?? Globe;
  const isDirect = c.kind === 'email' || c.kind === 'phone';
  const url = c.kind === 'email' ? safeUrl(`mailto:${c.value}`) : c.kind === 'phone' ? phoneHref(c.value) : safeUrl(c.url);
  const copyText = c.kind === 'location' || isDirect ? c.value : url ?? c.value;

  return (
    <li className="card flex min-w-0 items-center gap-4 p-4 sm:p-5" data-testid="contact-card">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent">
        <Icon className="h-5 w-5" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-muted">
          {c.label}        </p>
        {url ? (
          <a href={url} target={isDirect ? undefined : '_blank'} rel={isDirect ? undefined : 'noopener noreferrer'} className="wrap-any mt-0.5 block text-sm font-medium text-fg hover:text-accent">
            {c.value || url}
            {!isDirect && <span className="sr-only"> (opens in a new tab)</span>}
          </a>
        ) : (
          <p className="wrap-any mt-0.5 text-sm font-medium text-fg">{c.value}</p>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-1">
        {url && !isDirect && (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-elevated hover:text-fg sm:inline-flex"
            aria-label={`Open ${c.label} (opens in a new tab)`}
          >
            <ExternalLink className="h-4 w-4" />
          </a>
        )}
        {copyText && (
          <button
            type="button"
            onClick={async () => {
              if (await copy(copyText, c.label)) {
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }
            }}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-elevated hover:text-fg"
            aria-label={`Copy ${c.label}`}
            data-testid="copy-btn"
          >
            {copied ? <Check className="h-4 w-4 text-accent" /> : <Copy className="h-4 w-4" />}
          </button>
        )}
      </div>
    </li>
  );
}

type Errors = Partial<Record<'name' | 'email' | 'message', string>>;

function ContactForm({ to }: { to: string }) {
  const nameId = useId();
  const emailId = useId();
  const msgId = useId();
  const [values, setValues] = useState({ name: '', email: '', message: '', company: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'not-connected'>('idle');
  const enabled = isValidEmail(to);

  const validate = (): Errors => {
    const e: Errors = {};
    if (!values.name.trim()) e.name = 'Please enter your name.';
    else if (values.name.trim().length < 2) e.name = 'Name must be at least 2 characters.';
    if (!values.email.trim()) e.email = 'Please enter your email address.';
    else if (!isValidEmail(values.email)) e.email = 'Please enter a valid email address (e.g. name@company.com).';
    if (!values.message.trim()) e.message = 'Please enter a message.';
    else if (values.message.trim().length < 10) e.message = 'Message must be at least 10 characters.';
    return e;
  };

  const submit = (ev: FormEvent) => {
    ev.preventDefault();
    if (values.company) return; // honeypot: bots fill hidden fields
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      const first = e.name ? nameId : e.email ? emailId : msgId;
      document.getElementById(first)?.focus();
      return;
    }
    if (!enabled) {
      setState('not-connected');
      return;
    }
    setState('sending');
    const subject = encodeURIComponent(`Portfolio enquiry from ${values.name.trim()}`);
    const body = encodeURIComponent(`${values.message.trim()}\n\n— ${values.name.trim()} (${values.email.trim()})`);
    // No email backend is connected: hand off to the visitor's email app.
    window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
    setTimeout(() => setState('done'), 600);
  };

  const field = (key: 'name' | 'email' | 'message', id: string) => ({
    id,
    value: values[key],
    onChange: (e: { target: { value: string } }) => {
      setValues((v) => ({ ...v, [key]: e.target.value }));
      if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }));
      if (state !== 'idle' && state !== 'sending') setState('idle');
    },
    'aria-invalid': !!errors[key] || undefined,
    'aria-describedby': errors[key] ? `${id}-error` : undefined,
    className: `input ${errors[key] ? 'border-danger focus:border-danger focus:ring-danger/30' : ''}`,
  });

  return (
    <form onSubmit={submit} noValidate className="card min-w-0 p-5 sm:p-7" aria-labelledby="form-title" data-testid="contact-form">
      <h3 id="form-title" className="text-lg font-semibold text-fg">
        Send a message
      </h3>
      <p className="mt-2 flex gap-2 rounded-lg border border-accent2/30 bg-accent2/10 p-3 text-xs text-fg" data-testid="form-notice">
        <Info className="mt-px h-4 w-4 shrink-0 text-accent2" aria-hidden />
        <span className="min-w-0">
          {enabled
            ? 'This form is not connected to an email service. Submitting opens your email app with the message pre-filled.'
            : 'The contact form is not connected yet. Please reach out via LinkedIn or GitHub above.'}
        </span>
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="min-w-0">
          <label htmlFor={nameId} className="label">
            Name <span className="text-danger">*</span>
          </label>
          <input type="text" autoComplete="name" maxLength={100} required {...field('name', nameId)} data-testid="form-name" />
          {errors.name && (
            <p id={`${nameId}-error`} className="mt-1 text-xs text-danger" role="alert">
              {errors.name}
            </p>
          )}
        </div>
        <div className="min-w-0">
          <label htmlFor={emailId} className="label">
            Email <span className="text-danger">*</span>
          </label>
          <input type="email" autoComplete="email" maxLength={254} required {...field('email', emailId)} data-testid="form-email" />
          {errors.email && (
            <p id={`${emailId}-error`} className="mt-1 text-xs text-danger" role="alert">
              {errors.email}
            </p>
          )}
        </div>
      </div>
      <div className="mt-4 min-w-0">
        <label htmlFor={msgId} className="label">
          Message <span className="text-danger">*</span>
        </label>
        <textarea rows={5} maxLength={3000} required {...field('message', msgId)} data-testid="form-message" />
        {errors.message && (
          <p id={`${msgId}-error`} className="mt-1 text-xs text-danger" role="alert">
            {errors.message}
          </p>
        )}
      </div>
      {/* Honeypot (hidden from humans and assistive tech) */}
      <div className="hidden" aria-hidden>
        <label>
          Company
          <input tabIndex={-1} autoComplete="off" value={values.company} onChange={(e) => setValues((v) => ({ ...v, company: e.target.value }))} />
        </label>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={state === 'sending'} data-testid="form-submit">
          {state === 'sending' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          {enabled ? 'Open in email app' : 'Validate message'}
        </Button>
        {state === 'not-connected' && (
          <p className="flex items-start gap-1.5 text-sm text-warn" role="status" data-testid="form-not-connected">
            <Info className="mt-0.5 h-4 w-4 shrink-0" /> Your message looks good, but it was not sent because this form is not connected yet. Please contact me via LinkedIn.
          </p>
        )}
        {state === 'done' && (
          <p className="flex items-center gap-1.5 text-sm text-accent" role="status" data-testid="form-success">
            <Check className="h-4 w-4" /> Your email app should now be open with the message ready to send.
          </p>
        )}
      </div>
    </form>
  );
}

export function Contact() {
  const { data } = usePortfolio();
  const contacts = useVisibleItems(data.contacts);
  const primaryPhone = contacts.find((c) => c.visible && c.kind === 'phone' && phoneHref(c.value));

  return (
    <section id="contact" aria-labelledby="contact-title" className="section section-tint">
      <div className="container-page">
        <SectionHeading index="06" eyebrow="Contact" id="contact-title" title="Let's Work Together" />

        <div className="relative mb-12 overflow-hidden rounded-3xl border border-accent/30 bg-gradient-to-br from-accent/15 via-card to-accent2/10 p-6 sm:p-10 lg:p-12">
          <div className="grid-bg pointer-events-none absolute inset-0 opacity-60" aria-hidden />
          <div className="relative max-w-3xl">
            <p className="font-heading text-2xl font-bold leading-tight text-fg sm:text-3xl lg:text-4xl" data-testid="contact-headline">
              {data.copy.contactHeadline}
            </p>
            {data.copy.contactIntro && <p className="mt-4 text-base text-muted sm:text-lg">{data.copy.contactIntro}</p>}
            <div className="mt-6 flex flex-wrap gap-3">
              {safeUrl(data.profile.linkedinUrl) && (
                <a
                  href={safeUrl(data.profile.linkedinUrl)!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-medium text-onaccent hover:bg-accent/90"
                >
                  <Linkedin className="h-4 w-4" /> Connect on LinkedIn<span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}
              {isValidEmail(data.profile.email) && (
                <a href={`mailto:${data.profile.email}`} className="inline-flex items-center gap-2 rounded-xl border border-line bg-card px-5 py-3 text-sm font-medium text-fg hover:border-accent">
                  <Mail className="h-4 w-4" /> Email me
                </a>
              )}
              {primaryPhone && (
                <a href={phoneHref(primaryPhone.value)!} className="inline-flex items-center gap-2 rounded-xl border border-line bg-card px-5 py-3 text-sm font-medium text-fg hover:border-accent">
                  <Phone className="h-4 w-4" /> {primaryPhone.value}
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          <ul className="flex min-w-0 flex-col gap-3" aria-label="Contact details">
            {contacts.map((c) => (
              <ContactCard key={c.id} c={c} />
            ))}
          </ul>
          <ContactForm to={data.profile.email} />
        </div>
      </div>
    </section>
  );
}
