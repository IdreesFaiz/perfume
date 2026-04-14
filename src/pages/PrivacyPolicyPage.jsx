import { useEffect, useState } from 'react'
import { apiClient } from '../api/client'
import SectionHeader from '../components/SectionHeader'

function PrivacyPolicyPage() {
  const [privacy, setPrivacy] = useState({ title: '', description: '', sections: [] })

  useEffect(() => {
    apiClient.get('/public/privacy').then(setPrivacy).catch(() => null)
  }, [])

  return (
    <div className="glass-card p-6 sm:p-8">
      <SectionHeader
        eyebrow="Legal"
        title={privacy.title || 'Privacy Policy'}
        description={privacy.description || 'This policy explains how XYZ Games Studio handles user information across its mobile games and services.'}
      />

      <div className="space-y-6 text-sm text-[var(--text-muted)] leading-7">
        {(privacy.sections || []).map((section) => (
          <section key={section.heading}>
            <h3 className="font-heading text-xl text-white">{section.heading}</h3>
            <p>{section.content}</p>
          </section>
        ))}
      </div>
    </div>
  )
}

export default PrivacyPolicyPage
