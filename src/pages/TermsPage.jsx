import { useEffect, useState } from 'react'
import { apiClient } from '../api/client'
import SectionHeader from '../components/SectionHeader'

function TermsPage() {
  const [terms, setTerms] = useState({ title: '', description: '', sections: [] })

  useEffect(() => {
    apiClient.get('/public/terms').then(setTerms).catch(() => null)
  }, [])

  return (
    <div className="glass-card p-6 sm:p-8">
      <SectionHeader
        eyebrow="Legal"
        title={terms.title || 'Terms & Conditions'}
        description={terms.description || 'By using our games and website, you agree to the terms listed below.'}
      />

      <div className="space-y-6 text-sm leading-7 text-[var(--text-muted)]">
        {(terms.sections || []).map((section) => (
          <section key={section.heading}>
            <h3 className="font-heading text-xl text-white">{section.heading}</h3>
            <p>{section.content}</p>
          </section>
        ))}
      </div>
    </div>
  )
}

export default TermsPage
