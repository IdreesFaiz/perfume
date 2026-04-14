import { useEffect, useState } from 'react'
import SectionHeader from '../components/SectionHeader'
import { apiClient } from '../api/client'

function isImageAvatar(value) {
  if (!value || typeof value !== 'string') return false
  return /^(https?:\/\/|\/|data:image\/)/i.test(value)
}

function initialsFromName(name) {
  return (name || 'NA')
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

function AboutPage() {
  const [about, setAbout] = useState({ heroTitle: '', heroSubtitle: '', missionTitle: '', missionText: '', visionTitle: '', visionText: '', team: [] })

  useEffect(() => {
    apiClient.get('/public/about').then(setAbout).catch(() => null)
  }, [])

  const team = (about.team || []).map((member) => {
    if ((member.name || '').toLowerCase().includes('abdullah')) {
      return {
        ...member,
        name: 'Sarmad Zadi',
        role: 'Game Developer',
        avatar: 'MA',
        bio: 'Game developer focused on building engaging, polished, and high-performance gaming experiences.',
        ctaLabel: '',
        ctaLink: '',
      }
    }

    return member
  })

  return (
    <div className="space-y-14">
      <SectionHeader
        eyebrow="About Us"
        title={about.heroTitle || 'Crafting Mobile Worlds That Keep Players Coming Back'}
        description={about.heroSubtitle || 'XYZ Games Studio is a mobile game company focused on premium gameplay design, stable backend infrastructure, and long-term community growth.'}
      />

      <section className="grid gap-6 md:grid-cols-2">
        <article className="glass-card p-6">
          <h3 className="font-heading text-2xl text-white">{about.missionTitle || 'Our Mission'}</h3>
          <p className="mt-3 text-[var(--text-muted)]">
            {about.missionText || 'Build engaging and fair mobile games that are fun to play, optimized for performance, and trusted by global Android users.'}
          </p>
        </article>
        <article className="glass-card p-6">
          <h3 className="font-heading text-2xl text-white">{about.visionTitle || 'Our Vision'}</h3>
          <p className="mt-3 text-[var(--text-muted)]">
            {about.visionText || 'Become a top-tier game publisher on Google Play through innovation, design excellence, and player-first decision making.'}
          </p>
        </article>
      </section>

      <section>
        <SectionHeader
          eyebrow="Leadership"
          title="Meet The Team"
          description="A multidisciplinary team of developers, artists, and product experts with strong mobile DNA."
        />
        <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-2">
          {team.map((member) => (
            <article
              key={member.id || member.name}
              className="glass-card group p-8 text-center transition-transform duration-300 hover:-translate-y-1"
            >
              {isImageAvatar(member.avatar) ? (
                <div className="mx-auto h-20 w-20 overflow-hidden rounded-full border border-white/15 shadow-[0_0_30px_var(--neon-cyan-glow)]">
                  <img src={member.avatar} alt={member.name} className="h-full w-full object-cover" />
                </div>
              ) : (
                <div className="mx-auto grid h-20 w-20 place-content-center rounded-full bg-gradient-to-br from-[var(--neon-cyan)] to-[var(--neon-purple)] font-heading text-3xl text-slate-950 shadow-[0_0_30px_var(--neon-cyan-glow)]">
                  {member.avatar && !isImageAvatar(member.avatar) ? member.avatar.slice(0, 2).toUpperCase() : initialsFromName(member.name)}
                </div>
              )}
              <h3 className="mt-5 text-4 font-semibold text-white sm:text-3xl">{member.name}</h3>
              <p className="mt-1 text-base text-[var(--text-muted)]">{member.role}</p>
              {member.bio ? <p className="mt-3 text-sm text-[var(--text-muted)]">{member.bio}</p> : null}
              {member.ctaLabel && member.ctaLink ? (
                <a href={member.ctaLink} target="_blank" rel="noreferrer" className="btn-outline mt-5 inline-flex">
                  {member.ctaLabel}
                </a>
              ) : null}
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}

export default AboutPage
