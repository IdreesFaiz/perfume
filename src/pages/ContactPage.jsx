import { useEffect, useState } from 'react'
import { apiClient } from '../api/client'
import SectionHeader from '../components/SectionHeader'

function ContactPage() {
  const [submitted, setSubmitted] = useState(false)
  const [contact, setContact] = useState({ headline: '', description: '', email: '', location: '', socials: [] })
  const [form, setForm] = useState({ name: '', email: '', message: '' })

  useEffect(() => {
    apiClient.get('/public/contact').then(setContact).catch(() => null)
  }, [])

  const handleSubmit = async (event) => {
    event.preventDefault()
    await apiClient.post('/public/contact-message', form)
    setSubmitted(true)
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
      <section className="glass-card p-6 sm:p-8">
        <SectionHeader
          eyebrow="Contact"
          title={contact.headline || "Let's Build The Next Hit Game"}
          description={contact.description || 'Tell us about your requirements, partnership request, or business inquiry.'}
        />

        {submitted ? (
          <div className="rounded-xl border border-emerald-400/40 bg-emerald-400/10 p-4 text-emerald-200">
            Thanks for contacting us. Our team will reply shortly.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              required
              placeholder="Name"
              className="input-control"
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
            />
            <input
              type="email"
              required
              placeholder="Email"
              className="input-control"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
            />
            <textarea
              rows="5"
              required
              placeholder="Message"
              className="input-control"
              value={form.message}
              onChange={(event) => setForm({ ...form, message: event.target.value })}
            />
            <button type="submit" className="btn-primary w-full justify-center sm:w-auto">
              Send Message
            </button>
          </form>
        )}
      </section>

      <aside className="space-y-4">
        <article className="glass-card p-6">
          <h3 className="font-semibold text-white">Email</h3>
          <a href={`mailto:${contact.email || 'support@company.com'}`} className="mt-2 block text-[var(--neon-cyan)]">
            {contact.email || 'support@company.com'}
          </a>
        </article>
        <article className="glass-card p-6">
          <h3 className="font-semibold text-white">Location</h3>
          <p className="mt-2 text-[var(--text-muted)]">{contact.location || 'Lahore, Pakistan'}</p>
        </article>
        <article className="glass-card p-6">
          <h3 className="font-semibold text-white">Social Media</h3>
          <div className="mt-2 flex flex-col gap-2 text-[var(--text-muted)]">
            {(contact.socials || []).map((item) => (
              <a key={item.platform} href={item.url} target="_blank" rel="noreferrer" className="hover:text-white">
                {item.platform}
              </a>
            ))}
          </div>
        </article>
      </aside>
    </div>
  )
}

export default ContactPage
