import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiClient } from '../api/client'
import GameCard, { StatCard } from '../components/GameCard'
import SectionHeader from '../components/SectionHeader'
import { games as fallbackGames, testimonials as fallbackTestimonials } from '../data/games'

const MotionDiv = motion.div

const defaultDeveloper = {
  name: 'M Abdullah',
  role: 'Operations Manager',
  avatar: 'MA',
  bio: 'Creative and detail-focused developer with strong expertise in modern full stack experiences, clean interfaces, and scalable web solutions. Also experienced as an app developer, desktop developer, and application developer.',
  ctaLabel: 'View Portfolio',
  ctaLink: 'https://portfolio-omega-jet-b832nexgmd.vercel.app/',
}

function isImageAvatar(value) {
  if (!value || typeof value !== 'string') return false
  return /^(https?:\/\/|\/|data:image\/)/i.test(value)
}

function initialsFromName(name) {
  return (name || 'SZ')
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

function HomePage() {
  const [home, setHome] = useState({ hero: {}, stats: [], testimonials: [] })
  const [games, setGames] = useState(fallbackGames)
  const [developer, setDeveloper] = useState(defaultDeveloper)

  useEffect(() => {
    Promise.all([
      apiClient.get('/public/home'),
      apiClient.get('/public/games'),
      apiClient.get('/public/about'),
    ])
      .then(([homeData, gamesData, aboutData]) => {
        setHome(homeData || {})
        setGames(gamesData || fallbackGames)

        const team = aboutData?.team || []
        const primary =
          team.find((member) => (member.name || '').toLowerCase().includes('abdullah')) ||
          team[0] ||
          null
        if (primary) {
          setDeveloper({
            name: primary.name || defaultDeveloper.name,
            role: primary.role || defaultDeveloper.role,
            avatar: primary.avatar || initialsFromName(primary.name),
            bio: primary.bio || defaultDeveloper.bio,
            ctaLabel: primary.ctaLabel || defaultDeveloper.ctaLabel,
            ctaLink: primary.ctaLink || defaultDeveloper.ctaLink,
          })
        }
      })
      .catch(() => null)
  }, [])

  const featuredGames = (games || fallbackGames).slice(0, 3)
  const stats = home.stats?.length
    ? home.stats
    : [
        { label: 'Total Downloads', value: '58M+' },
        { label: 'Monthly Active Users', value: '6.2M' },
        { label: 'Average Rating', value: '4.8★' },
        { label: 'Countries Reached', value: '120+' },
      ]
  const testimonials = home.testimonials?.length ? home.testimonials : fallbackTestimonials
  const hero = home.hero || {}

  return (
    <div className="space-y-20">
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-black/40 to-cyan-900/20 p-8 sm:p-12">
        <div className="absolute -left-8 -top-8 h-52 w-52 rounded-full bg-[var(--neon-purple-glow)] blur-3xl" />
        <div className="absolute -bottom-12 right-0 h-64 w-64 rounded-full bg-[var(--neon-cyan-glow)] blur-3xl" />

        <MotionDiv
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative z-10"
        >
          <p className="text-xs uppercase tracking-[0.35em] text-[var(--neon-cyan)]">Mobile Game Development Company</p>
          <h1 className="mt-4 max-w-3xl font-heading text-4xl text-white sm:text-5xl lg:text-6xl">
            {hero.title || 'XYZ Games Studio'}
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-[var(--text-muted)]">
            {hero.description || 'We Build Next-Gen Mobile Games with competitive gameplay, cinematic visuals, and scalable live-ops systems for Android audiences worldwide.'}
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link to={hero.primaryCtaLink || '/games'} className="btn-primary">
              {hero.primaryCtaText || 'Download Games'}
            </Link>
            <Link to={hero.secondaryCtaLink || '/contact'} className="btn-outline">
              {hero.secondaryCtaText || 'Contact Us'}
            </Link>
          </div>
        </MotionDiv>
      </section>

      <section>
        <SectionHeader
          eyebrow="Featured Titles"
          title="Games Loved by Millions"
          description="Our games are optimized for retention, monetization, and long-term player trust on Google Play Store."
        />
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {featuredGames.map((game) => (
            <GameCard key={game.id} game={game} />
          ))}
        </div>
      </section>

      <section>
        <SectionHeader
          eyebrow="Company Stats"
          title="Data-Driven Publishing"
          description="We monitor analytics, player behavior, and server stability to deliver top-tier experiences."
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <StatCard key={stat.label} label={stat.label} value={stat.value} />
          ))}
        </div>
      </section>

      <section>
        <SectionHeader
          eyebrow="Community Voices"
          title="Player Testimonials"
          description="Feedback from our global community keeps us focused on quality and fairness."
        />
        <div className="grid gap-6 md:grid-cols-2">
          {testimonials.map((item) => (
            <article key={item.id} className="glass-card p-6">
              <p className="text-[var(--text-muted)]">"{item.feedback}"</p>
              <p className="mt-4 font-semibold text-white">{item.name}</p>
              <p className="text-sm text-[var(--text-muted)]">{item.role}</p>
            </article>
          ))}
        </div>
      </section>

      <section>
        <SectionHeader
          eyebrow="Developed By"
          title="Core Developer"
          description="Designed and engineered with a focus on modern UX, performance, and scalable web architecture."
        />
        <article className="glass-card mx-auto max-w-2xl p-6 text-center sm:p-8">
          {isImageAvatar(developer.avatar) ? (
            <div className="mx-auto h-32 w-32 overflow-hidden rounded-full border-2 border-slate-950/60 shadow-[0_0_40px_var(--neon-cyan-glow)]">
              <img src={developer.avatar} alt={developer.name} className="h-full w-full object-cover" />
            </div>
          ) : (
            <div className="mx-auto w-fit rounded-full bg-gradient-to-br from-[var(--neon-cyan)] to-[var(--neon-purple)] p-2 shadow-[0_0_40px_var(--neon-cyan-glow)]">
              <div className="grid h-32 w-32 place-content-center rounded-full border-2 border-slate-950/60 bg-[var(--bg-glass)] text-4xl font-heading text-white">
                {String(developer.avatar || initialsFromName(developer.name)).slice(0, 2).toUpperCase()}
              </div>
            </div>
          )}
          <h3 className="mt-4 font-heading text-3xl text-white">{developer.name}</h3>
          <p className="mx-auto mt-2 inline-flex rounded-full border border-[var(--neon-cyan)]/35 bg-white/5 px-4 py-1 text-sm text-white/90">
            {developer.role}
          </p>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-[var(--text-muted)]">
            {developer.bio}
          </p>
          {developer.ctaLink ? (
            <a
              href={developer.ctaLink}
              target="_blank"
              rel="noreferrer"
              className="btn-outline mt-5 inline-flex rounded-lg px-5 py-2 text-sm font-semibold"
            >
              {developer.ctaLabel || 'View Portfolio'}
            </a>
          ) : null}
        </article>
      </section>
    </div>
  )
}

export default HomePage
