import { useRef, useState } from 'react';
import Icon from '../components/Icon';
import { SOCIALS } from '../data/profile';

const EMAIL = 'kumar041232@gmail.com';
const SUBJECT = 'New Project Inquiry - Portfolio';

const CONTACT_ITEMS = [
  { icon: 'mail', title: 'Email', value: EMAIL, href: `mailto:${EMAIL}` },
  { icon: 'phone', title: 'Phone', value: '+91 82732 43959', href: 'tel:+918273243959' },
  { icon: 'message', title: 'WhatsApp', value: 'Chat on WhatsApp', href: 'https://wa.me/918273243959' },
  { icon: 'map-pin', title: 'Location', value: 'Agra, Uttar Pradesh, India' },
  { icon: 'clock', title: 'Hours', value: 'Mon–Sat, 9:00 AM – 7:00 PM IST' },
];

const FAQS = [
  { q: 'How long does a project take?', a: 'A focused module takes 2–4 weeks. A full platform with apps and an admin panel usually takes 2–4 months. You get a milestone plan before we start.' },
  { q: 'Can you join an existing codebase?', a: 'Yes. I regularly take over or extend existing Node.js, React and Solidity codebases, starting with a short review so I know where the risks are.' },
  { q: 'How do payments work?', a: 'Milestone-based, by bank transfer or UPI, or internationally via Wise or PayPal.' },
  { q: 'Do you support the product after launch?', a: 'Every build includes 30 days of support. After that, I offer monthly maintenance covering monitoring, updates and improvements.' },
];

export default function Contact() {
  const formRef = useRef(null);
  const [status, setStatus] = useState({ type: null, message: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = formRef.current;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    setSubmitting(true);
    setStatus({ type: null, message: '' });

    try {
      const formData = new FormData(form);
      formData.append('_subject', SUBJECT);
      formData.append('_captcha', 'false');

      const response = await fetch(`https://formsubmit.co/ajax/${EMAIL}`, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: formData,
      });

      const result = await response.json();
      if (!response.ok || (result.success !== true && result.success !== 'true')) {
        throw new Error(result.message || 'Unable to send message right now.');
      }

      form.reset();
      setStatus({ type: 'success', message: 'Thanks, your message is in. I will get back to you within 24 hours.' });
      setTimeout(() => setStatus({ type: null, message: '' }), 6000);
    } catch {
      const body = [
        `Name: ${form.name?.value || ''}`,
        `Email: ${form.email?.value || ''}`,
        `Phone: ${form.phone?.value || ''}`,
        `Service: ${form.service?.value || ''}`,
        `Budget: ${form.budget?.value || ''}`,
        '',
        'Project Details:',
        form.message?.value || '',
      ].join('\n');

      setStatus({ type: 'error', message: 'Direct submit failed. Opening your email app with the message pre-filled.' });
      window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(SUBJECT)}&body=${encodeURIComponent(body)}`;
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow reveal">Contact</span>
          <h1 className="reveal">Let's talk about what you're building.</h1>
          <p className="lead reveal">
            Share a few details about your product. I reply within 24 hours, and the first consultation is free.
          </p>
        </div>
      </section>

      <section className="section section-tight">
        <div className="container contact-grid">
          <div className="contact-info glass reveal">
            <h3>Reach me directly</h3>
            {CONTACT_ITEMS.map((c) => (
              <div className="contact-row" key={c.title}>
                <span className="included-icon"><Icon name={c.icon} size={17} /></span>
                <div>
                  <span className="mono-label">{c.title}</span>
                  {c.href ? (
                    <a href={c.href} {...(c.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{c.value}</a>
                  ) : (
                    <p>{c.value}</p>
                  )}
                </div>
              </div>
            ))}
            <div className="social-row">
              {SOCIALS.map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="icon-btn" aria-label={s.label} title={s.label}>
                  <Icon name={s.icon} size={17} />
                </a>
              ))}
            </div>
          </div>

          <form ref={formRef} onSubmit={handleSubmit} noValidate className="contact-form glass reveal">
            <h3>Send a message</h3>
            <div className="form-row">
              <label className="field">
                <span>Name *</span>
                <input type="text" name="name" placeholder="Your name" required autoComplete="name" />
              </label>
              <label className="field">
                <span>Email *</span>
                <input type="email" name="email" placeholder="name@company.com" required autoComplete="email" />
              </label>
            </div>
            <div className="form-row">
              <label className="field">
                <span>Phone / WhatsApp</span>
                <input type="tel" name="phone" placeholder="+91 98765 43210" autoComplete="tel" />
              </label>
              <label className="field">
                <span>What do you need? *</span>
                <select name="service" defaultValue="" required>
                  <option value="" disabled>Select…</option>
                  <option>Full platform (backend + web + app)</option>
                  <option>Smart contracts / Web3</option>
                  <option>Backend &amp; APIs</option>
                  <option>Admin panel / dashboard</option>
                  <option>Cloud / DevOps</option>
                  <option>Dedicated engineer (monthly)</option>
                  <option>Audit / consulting</option>
                  <option>Something else</option>
                </select>
              </label>
            </div>
            <label className="field">
              <span>Budget</span>
              <select name="budget" defaultValue="">
                <option value="" disabled>Select a range…</option>
                <option>Under ₹50,000</option>
                <option>₹50,000 – ₹1,50,000</option>
                <option>₹1,50,000 – ₹5,00,000</option>
                <option>₹5,00,000+</option>
                <option>Prefer to discuss</option>
              </select>
            </label>
            <label className="field">
              <span>Project details *</span>
              <textarea name="message" rows={5} placeholder="What are you building, who is it for, and when do you need it?" required />
            </label>
            <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
              {submitting ? 'Sending…' : <>Send message <Icon name="send" size={16} /></>}
            </button>
            {status.type && (
              <p className={`form-status is-${status.type}`} role="status">{status.message}</p>
            )}
          </form>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">FAQ</span>
              <h2>Common questions</h2>
            </div>
          </div>
          <div className="faq-grid" data-stagger>
            {FAQS.map((f) => (
              <details className="faq glass" key={f.q}>
                <summary>{f.q}<Icon name="plus" size={16} /></summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
