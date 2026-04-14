import { useEffect, useState } from 'react'
import { FAQItem } from '../components/GameCard'
import { apiClient } from '../api/client'
import SectionHeader from '../components/SectionHeader'
import { faqs as fallbackFaqs } from '../data/games'

function SupportPage() {
  const [openItem, setOpenItem] = useState(1)
  const [support, setSupport] = useState({ helpEmail: '', troubleshooting: [], faqs: [] })

  useEffect(() => {
    apiClient.get('/public/support').then(setSupport).catch(() => null)
  }, [])

  const handleToggle = (id) => {
    setOpenItem((prev) => (prev === id ? null : id))
  }

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Support"
        title="Need Help? We Are Here"
        description="Find quick answers, troubleshooting guidance, and contact channels."
      />

      <section className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
        <div className="space-y-3">
          {(support.faqs?.length ? support.faqs : fallbackFaqs).map((faq) => (
            <FAQItem key={faq.id} faq={faq} openItem={openItem} onToggle={handleToggle} />
          ))}
        </div>
        <aside className="glass-card h-fit p-6">
          <h3 className="font-heading text-2xl text-white">Troubleshooting</h3>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-[var(--text-muted)]">
            {(support.troubleshooting?.length ? support.troubleshooting : [
              'Update the app to the latest version from Google Play.',
              'Clear app cache and restart your device.',
              'Verify stable internet before ranked matches.',
            ]).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="mt-5 text-sm text-[var(--text-muted)]">
            Support email: <a href={`mailto:${support.helpEmail || 'support@company.com'}`} className="text-[var(--neon-cyan)]">{support.helpEmail || 'support@company.com'}</a>
          </p>
        </aside>
      </section>
    </div>
  )
}

export default SupportPage
