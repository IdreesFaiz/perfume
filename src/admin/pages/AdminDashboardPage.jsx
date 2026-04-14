import { useEffect, useMemo, useState } from 'react'
import { apiClient } from '../../api/client'
import ImageUploadInput from '../components/ImageUploadInput'

function csvLines(value) {
  return value.split('\n').map((line) => line.trim()).filter(Boolean)
}

function csvObjects(value, parts) {
  return csvLines(value).map((line, index) => {
    const split = line.split('|').map((item) => item.trim())
    const object = { id: `${Date.now()}-${index + 1}` }
    parts.forEach((key, partIndex) => {
      object[key] = split[partIndex] || ''
    })
    return object
  })
}

function AdminDashboardPage() {
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [site, setSite] = useState({ companyName: '', publisherTagline: '', footerText: '' })
  const [home, setHome] = useState({ hero: {}, statsCsv: '', testimonialsCsv: '' })
  const [about, setAbout] = useState({ heroTitle: '', heroSubtitle: '', missionTitle: '', missionText: '', visionTitle: '', visionText: '' })
  const [team, setTeam] = useState([])
  const [games, setGames] = useState([])
  const [support, setSupport] = useState({ helpEmail: '', troubleshootingCsv: '', faqsCsv: '' })
  const [contact, setContact] = useState({ headline: '', description: '', email: '', location: '', socialsCsv: '' })
  const [privacy, setPrivacy] = useState({ title: '', description: '', sectionsCsv: '' })
  const [terms, setTerms] = useState({ title: '', description: '', sectionsCsv: '' })
  const [images, setImages] = useState([])

  const [teamForm, setTeamForm] = useState({ name: '', role: '', avatar: '', bio: '', ctaLabel: '', ctaLink: '' })
  const [editingTeamId, setEditingTeamId] = useState('')
  const [gameForm, setGameForm] = useState({ title: '', genre: '', rating: '', downloads: '', shortDescription: '', fullDescription: '', thumbnail: '', screenshotsCsv: '', featuresCsv: '', playStoreUrl: '' })
  const [editingGameId, setEditingGameId] = useState('')

  const applyLoadedData = ([siteData, homeData, aboutData, teamData, gamesData, supportData, contactData, privacyData, termsData, imagesData]) => {
    setSite(siteData)
    setHome({
      hero: homeData.hero || {},
      statsCsv: (homeData.stats || []).map((item) => `${item.label}|${item.value}`).join('\n'),
      testimonialsCsv: (homeData.testimonials || []).map((item) => `${item.name}|${item.role}|${item.feedback}`).join('\n'),
    })
    setAbout(aboutData)
    setTeam(teamData)
    setGames(gamesData)
    setSupport({
      helpEmail: supportData.helpEmail || '',
      troubleshootingCsv: (supportData.troubleshooting || []).join('\n'),
      faqsCsv: (supportData.faqs || []).map((item) => `${item.question}|${item.answer}`).join('\n'),
    })
    setContact({
      headline: contactData.headline || '',
      description: contactData.description || '',
      email: contactData.email || '',
      location: contactData.location || '',
      socialsCsv: (contactData.socials || []).map((item) => `${item.platform}|${item.url}`).join('\n'),
    })
    setPrivacy({
      title: privacyData.title || '',
      description: privacyData.description || '',
      sectionsCsv: (privacyData.sections || []).map((item) => `${item.heading}|${item.content}`).join('\n'),
    })
    setTerms({
      title: termsData.title || '',
      description: termsData.description || '',
      sectionsCsv: (termsData.sections || []).map((item) => `${item.heading}|${item.content}`).join('\n'),
    })
    setImages(imagesData)
  }

  const fetchAllData = () => Promise.all([
    apiClient.get('/admin/site'),
    apiClient.get('/admin/home'),
    apiClient.get('/admin/about'),
    apiClient.get('/admin/team'),
    apiClient.get('/admin/games'),
    apiClient.get('/admin/support'),
    apiClient.get('/admin/contact'),
    apiClient.get('/admin/privacy'),
    apiClient.get('/admin/terms'),
    apiClient.get('/admin/images'),
  ])

  const overviewCards = useMemo(() => ([
    { label: 'Brand', value: site.companyName || 'Not set', detail: site.publisherTagline || 'No publisher tagline' },
    { label: 'Home Hero', value: home.hero.title || 'Not set', detail: home.hero.subtitle || 'No subtitle' },
    { label: 'About Intro', value: about.heroTitle || 'Not set', detail: about.heroSubtitle || 'No about header' },
    { label: 'Games', value: `${games.length} game${games.length === 1 ? '' : 's'}`, detail: games[0]?.title || 'Add a game to populate the list' },
    { label: 'Team', value: `${team.length} member${team.length === 1 ? '' : 's'}`, detail: team[0]?.name || 'Add a team profile' },
    { label: 'Support', value: support.helpEmail || 'Not set', detail: `${support.faqsCsv ? support.faqsCsv.split('\n').filter(Boolean).length : 0} FAQ rows` },
    { label: 'Contact', value: contact.email || 'Not set', detail: contact.location || 'No location added' },
    { label: 'Policies', value: `${privacy.sectionsCsv ? privacy.sectionsCsv.split('\n').filter(Boolean).length : 0} privacy / ${terms.sectionsCsv ? terms.sectionsCsv.split('\n').filter(Boolean).length : 0} terms`, detail: `${privacy.title || 'Privacy'} · ${terms.title || 'Terms'}` },
    { label: 'Images', value: `${images.length} asset${images.length === 1 ? '' : 's'}`, detail: images[0]?.name || 'No uploaded images yet' },
  ]), [site, home, about, team, games, support, contact, privacy, terms, images])

  const reload = async () => {
    setLoading(true)
    try {
      applyLoadedData(await fetchAllData())
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true

    const boot = async () => {
      try {
        const data = await fetchAllData()
        if (!active) return
        applyLoadedData(data)
      } catch (error) {
        if (active) {
          setMessage(error.message || 'Failed to load admin data')
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    void boot()

    return () => {
      active = false
    }
  }, [])

  const saveSite = async () => {
    await apiClient.put('/admin/site', site)
    setMessage('Site settings saved')
  }

  const saveHome = async () => {
    await apiClient.put('/admin/home', {
      hero: home.hero,
      stats: csvObjects(home.statsCsv, ['label', 'value']),
      testimonials: csvObjects(home.testimonialsCsv, ['name', 'role', 'feedback']),
    })
    setMessage('Home updated')
  }

  const saveAbout = async () => {
    await apiClient.put('/admin/about', about)
    setMessage('About updated')
  }

  const saveTeam = async () => {
    if (!teamForm.name || !teamForm.role || !teamForm.avatar) return
    await apiClient.post('/admin/team', teamForm)
    setTeamForm({ name: '', role: '', avatar: '', bio: '', ctaLabel: '', ctaLink: '' })
    await reload()
    setMessage('Team member added')
  }

  const editTeam = async (member) => {
    await apiClient.put(`/admin/team/${member.id}`, member)
    setEditingTeamId('')
    await reload()
    setMessage('Team member updated')
  }

  const deleteTeam = async (id) => {
    await apiClient.del(`/admin/team/${id}`)
    await reload()
    setMessage('Team member deleted')
  }

  const saveGames = async () => {
    await apiClient.post('/admin/games', {
      ...gameForm,
      rating: Number(gameForm.rating || 0),
      features: csvLines(gameForm.featuresCsv),
      screenshots: csvLines(gameForm.screenshotsCsv),
    })
    setGameForm({ title: '', genre: '', rating: '', downloads: '', shortDescription: '', fullDescription: '', thumbnail: '', screenshotsCsv: '', featuresCsv: '', playStoreUrl: '' })
    await reload()
    setMessage('Game added')
  }

  const editGame = async (game) => {
    await apiClient.put(`/admin/games/${game.id}`, {
      ...game,
      rating: Number(game.rating || 0),
    })
    setEditingGameId('')
    await reload()
    setMessage('Game updated')
  }

  const deleteGame = async (id) => {
    await apiClient.del(`/admin/games/${id}`)
    await reload()
    setMessage('Game deleted')
  }

  const saveSupport = async () => {
    await apiClient.put('/admin/support', {
      helpEmail: support.helpEmail,
      troubleshooting: csvLines(support.troubleshootingCsv),
      faqs: csvObjects(support.faqsCsv, ['question', 'answer']),
    })
    setMessage('Support updated')
  }

  const saveContact = async () => {
    await apiClient.put('/admin/contact', {
      headline: contact.headline,
      description: contact.description,
      email: contact.email,
      location: contact.location,
      socials: csvObjects(contact.socialsCsv, ['platform', 'url']),
    })
    setMessage('Contact updated')
  }

  const savePrivacy = async () => {
    await apiClient.put('/admin/privacy', {
      title: privacy.title,
      description: privacy.description,
      sections: csvObjects(privacy.sectionsCsv, ['heading', 'content']),
    })
    setMessage('Privacy updated')
  }

  const saveTerms = async () => {
    await apiClient.put('/admin/terms', {
      title: terms.title,
      description: terms.description,
      sections: csvObjects(terms.sectionsCsv, ['heading', 'content']),
    })
    setMessage('Terms updated')
  }

  const uploadImage = async (file) => {
    const formData = new FormData()
    formData.append('image', file)
    await apiClient.post('/admin/upload', formData)
    await reload()
    setMessage('Image uploaded')
  }

  const deleteImage = async (id) => {
    await apiClient.del(`/admin/images/${id}`)
    await reload()
    setMessage('Image deleted')
  }

  const sections = useMemo(() => ([
    { id: 'site', label: 'Site' },
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'team', label: 'Team' },
    { id: 'games', label: 'Games' },
    { id: 'support', label: 'Support' },
    { id: 'contact', label: 'Contact' },
    { id: 'privacy', label: 'Privacy' },
    { id: 'terms', label: 'Terms' },
    { id: 'images', label: 'Images' },
  ]), [])

  if (loading) {
    return <div className="glass-card p-8 text-center text-white">Loading admin content...</div>
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
      <aside className="glass-card h-fit p-4 lg:sticky lg:top-24">
        <p className="font-heading text-lg text-white">Admin Panel</p>
        <nav className="mt-4 grid gap-2">
          {sections.map((section) => (
            <a key={section.id} href={`#${section.id}`} className="rounded-lg px-3 py-2 text-sm text-[var(--text-muted)] hover:bg-white/5 hover:text-white">
              {section.label}
            </a>
          ))}
        </nav>
      </aside>

      <div className="space-y-6">
        {message ? <div className="glass-card p-4 text-sm text-[var(--neon-cyan)]">{message}</div> : null}

        <section className="glass-card p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-[var(--neon-cyan)]">Website Overview</p>
              <h2 className="mt-2 font-heading text-2xl text-white">All site data at a glance</h2>
            </div>
            <button type="button" className="btn-outline" onClick={reload}>Refresh overview</button>
          </div>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {overviewCards.map((card) => (
              <article key={card.label} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs uppercase tracking-[0.28em] text-[var(--text-muted)]">{card.label}</p>
                <p className="mt-2 font-heading text-xl text-white">{card.value}</p>
                <p className="mt-2 text-sm text-[var(--text-muted)]">{card.detail}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="site" className="glass-card p-6 space-y-4">
          <h2 className="font-heading text-2xl text-white">Site Settings</h2>
          <div className="grid gap-3 md:grid-cols-3">
            <input className="input-control" value={site.companyName} onChange={(e) => setSite({ ...site, companyName: e.target.value })} placeholder="Company name" />
            <input className="input-control" value={site.publisherTagline} onChange={(e) => setSite({ ...site, publisherTagline: e.target.value })} placeholder="Publisher tagline" />
            <input className="input-control" value={site.footerText} onChange={(e) => setSite({ ...site, footerText: e.target.value })} placeholder="Footer text" />
          </div>
          <button type="button" className="btn-primary" onClick={saveSite}>Save Site</button>
        </section>

        <section id="home" className="glass-card p-6 space-y-4">
          <h2 className="font-heading text-2xl text-white">Home Page</h2>
          <div className="grid gap-3 md:grid-cols-2">
            <input className="input-control" value={home.hero.title || ''} onChange={(e) => setHome({ ...home, hero: { ...home.hero, title: e.target.value } })} placeholder="Hero title" />
            <input className="input-control" value={home.hero.subtitle || ''} onChange={(e) => setHome({ ...home, hero: { ...home.hero, subtitle: e.target.value } })} placeholder="Hero subtitle" />
            <textarea className="input-control md:col-span-2" rows="3" value={home.hero.description || ''} onChange={(e) => setHome({ ...home, hero: { ...home.hero, description: e.target.value } })} placeholder="Hero description" />
            <input className="input-control" value={home.hero.primaryCtaText || ''} onChange={(e) => setHome({ ...home, hero: { ...home.hero, primaryCtaText: e.target.value } })} placeholder="Primary CTA text" />
            <input className="input-control" value={home.hero.primaryCtaLink || ''} onChange={(e) => setHome({ ...home, hero: { ...home.hero, primaryCtaLink: e.target.value } })} placeholder="Primary CTA link" />
            <input className="input-control" value={home.hero.secondaryCtaText || ''} onChange={(e) => setHome({ ...home, hero: { ...home.hero, secondaryCtaText: e.target.value } })} placeholder="Secondary CTA text" />
            <input className="input-control" value={home.hero.secondaryCtaLink || ''} onChange={(e) => setHome({ ...home, hero: { ...home.hero, secondaryCtaLink: e.target.value } })} placeholder="Secondary CTA link" />
            <textarea className="input-control md:col-span-2" rows="4" value={home.statsCsv} onChange={(e) => setHome({ ...home, statsCsv: e.target.value })} placeholder="Stats: label|value per line" />
            <textarea className="input-control md:col-span-2" rows="4" value={home.testimonialsCsv} onChange={(e) => setHome({ ...home, testimonialsCsv: e.target.value })} placeholder="Testimonials: name|role|feedback per line" />
          </div>
          <button type="button" className="btn-primary" onClick={saveHome}>Save Home</button>
        </section>

        <section id="about" className="glass-card p-6 space-y-4">
          <h2 className="font-heading text-2xl text-white">About Page</h2>
          <div className="grid gap-3 md:grid-cols-2">
            <input className="input-control" value={about.heroTitle || ''} onChange={(e) => setAbout({ ...about, heroTitle: e.target.value })} placeholder="Hero title" />
            <input className="input-control" value={about.heroSubtitle || ''} onChange={(e) => setAbout({ ...about, heroSubtitle: e.target.value })} placeholder="Hero subtitle" />
            <input className="input-control" value={about.missionTitle || ''} onChange={(e) => setAbout({ ...about, missionTitle: e.target.value })} placeholder="Mission title" />
            <input className="input-control" value={about.visionTitle || ''} onChange={(e) => setAbout({ ...about, visionTitle: e.target.value })} placeholder="Vision title" />
            <textarea className="input-control md:col-span-2" rows="3" value={about.missionText || ''} onChange={(e) => setAbout({ ...about, missionText: e.target.value })} placeholder="Mission text" />
            <textarea className="input-control md:col-span-2" rows="3" value={about.visionText || ''} onChange={(e) => setAbout({ ...about, visionText: e.target.value })} placeholder="Vision text" />
          </div>
          <button type="button" className="btn-primary" onClick={saveAbout}>Save About</button>
        </section>

        <section id="team" className="glass-card p-6 space-y-4">
          <h2 className="font-heading text-2xl text-white">Team Members</h2>
          <div className="grid gap-3 md:grid-cols-2">
            <input className="input-control" value={teamForm.name} onChange={(e) => setTeamForm({ ...teamForm, name: e.target.value })} placeholder="Name" />
            <input className="input-control" value={teamForm.role} onChange={(e) => setTeamForm({ ...teamForm, role: e.target.value })} placeholder="Role" />
            <ImageUploadInput label="Avatar" value={teamForm.avatar} onChange={(value) => setTeamForm({ ...teamForm, avatar: value })} />
            <input className="input-control" value={teamForm.bio} onChange={(e) => setTeamForm({ ...teamForm, bio: e.target.value })} placeholder="Bio" />
            <input className="input-control" value={teamForm.ctaLabel} onChange={(e) => setTeamForm({ ...teamForm, ctaLabel: e.target.value })} placeholder="CTA label" />
            <input className="input-control" value={teamForm.ctaLink} onChange={(e) => setTeamForm({ ...teamForm, ctaLink: e.target.value })} placeholder="CTA link" />
          </div>
          <button type="button" className="btn-primary" onClick={saveTeam}>Add Team Member</button>
          <div className="grid gap-3 md:grid-cols-2">
            {team.map((member) => (
              <article key={member.id} className="glass-card p-4 space-y-3">
                {editingTeamId === member.id ? (
                  <>
                    <input className="input-control" value={member.name} onChange={(e) => setTeam(team.map((item) => item.id === member.id ? { ...item, name: e.target.value } : item))} />
                    <input className="input-control" value={member.role} onChange={(e) => setTeam(team.map((item) => item.id === member.id ? { ...item, role: e.target.value } : item))} />
                    <ImageUploadInput label="Avatar" value={member.avatar || ''} onChange={(value) => setTeam(team.map((item) => item.id === member.id ? { ...item, avatar: value } : item))} />
                    <input className="input-control" value={member.bio || ''} onChange={(e) => setTeam(team.map((item) => item.id === member.id ? { ...item, bio: e.target.value } : item))} placeholder="Bio" />
                    <div className="grid gap-3 md:grid-cols-2">
                      <input className="input-control" value={member.ctaLabel || ''} onChange={(e) => setTeam(team.map((item) => item.id === member.id ? { ...item, ctaLabel: e.target.value } : item))} placeholder="CTA label" />
                      <input className="input-control" value={member.ctaLink || ''} onChange={(e) => setTeam(team.map((item) => item.id === member.id ? { ...item, ctaLink: e.target.value } : item))} placeholder="CTA link" />
                    </div>
                    <div className="flex gap-2">
                      <button type="button" className="btn-primary" onClick={() => editTeam(member)}>Save</button>
                      <button type="button" className="btn-outline" onClick={() => setEditingTeamId('')}>Cancel</button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-3">
                      <div className="grid h-12 w-12 place-content-center rounded-full bg-gradient-to-br from-[var(--neon-cyan)] to-[var(--neon-purple)] font-heading text-sm text-slate-950">{member.avatar}</div>
                      <div>
                        <p className="font-semibold text-white">{member.name}</p>
                        <p className="text-sm text-[var(--text-muted)]">{member.role}</p>
                      </div>
                    </div>
                    <p className="text-sm text-[var(--text-muted)]">{member.bio || '-'}</p>
                    <div className="flex gap-2">
                      <button type="button" className="btn-outline" onClick={() => setEditingTeamId(member.id)}>Edit</button>
                      <button type="button" className="btn-outline" onClick={() => deleteTeam(member.id)}>Delete</button>
                    </div>
                  </>
                )}
              </article>
            ))}
          </div>
        </section>

        <section id="games" className="glass-card p-6 space-y-4">
          <h2 className="font-heading text-2xl text-white">Games</h2>
          <div className="grid gap-3 md:grid-cols-2">
            <input className="input-control" value={gameForm.title} onChange={(e) => setGameForm({ ...gameForm, title: e.target.value })} placeholder="Title" />
            <input className="input-control" value={gameForm.genre} onChange={(e) => setGameForm({ ...gameForm, genre: e.target.value })} placeholder="Genre" />
            <input className="input-control" value={gameForm.rating} onChange={(e) => setGameForm({ ...gameForm, rating: e.target.value })} placeholder="Rating" />
            <input className="input-control" value={gameForm.downloads} onChange={(e) => setGameForm({ ...gameForm, downloads: e.target.value })} placeholder="Downloads" />
            <input className="input-control md:col-span-2" value={gameForm.shortDescription} onChange={(e) => setGameForm({ ...gameForm, shortDescription: e.target.value })} placeholder="Short description" />
            <textarea className="input-control md:col-span-2" rows="3" value={gameForm.fullDescription} onChange={(e) => setGameForm({ ...gameForm, fullDescription: e.target.value })} placeholder="Full description" />
            <ImageUploadInput label="Thumbnail" value={gameForm.thumbnail} onChange={(value) => setGameForm({ ...gameForm, thumbnail: value })} />
            <textarea className="input-control md:col-span-2" rows="3" value={gameForm.screenshotsCsv} onChange={(e) => setGameForm({ ...gameForm, screenshotsCsv: e.target.value })} placeholder="Screenshot URLs per line" />
            <textarea className="input-control md:col-span-2" rows="3" value={gameForm.featuresCsv} onChange={(e) => setGameForm({ ...gameForm, featuresCsv: e.target.value })} placeholder="Features per line" />
            <input className="input-control md:col-span-2" value={gameForm.playStoreUrl} onChange={(e) => setGameForm({ ...gameForm, playStoreUrl: e.target.value })} placeholder="Play Store URL" />
          </div>
          <button type="button" className="btn-primary" onClick={saveGames}>Add Game</button>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-2">
            {games.map((game) => (
              <article key={game.id} className="glass-card p-4 space-y-3">
                {editingGameId === game.id ? (
                  <>
                    <input className="input-control" value={game.title} onChange={(e) => setGames(games.map((item) => item.id === game.id ? { ...item, title: e.target.value } : item))} />
                    <input className="input-control" value={game.genre} onChange={(e) => setGames(games.map((item) => item.id === game.id ? { ...item, genre: e.target.value } : item))} />
                    <input className="input-control" value={game.rating} onChange={(e) => setGames(games.map((item) => item.id === game.id ? { ...item, rating: e.target.value } : item))} />
                    <input className="input-control" value={game.downloads} onChange={(e) => setGames(games.map((item) => item.id === game.id ? { ...item, downloads: e.target.value } : item))} />
                    <input className="input-control" value={game.shortDescription} onChange={(e) => setGames(games.map((item) => item.id === game.id ? { ...item, shortDescription: e.target.value } : item))} />
                    <textarea className="input-control" rows="3" value={game.fullDescription} onChange={(e) => setGames(games.map((item) => item.id === game.id ? { ...item, fullDescription: e.target.value } : item))} />
                    <ImageUploadInput label="Thumbnail" value={game.thumbnail || ''} onChange={(value) => setGames(games.map((item) => item.id === game.id ? { ...item, thumbnail: value } : item))} />
                    <input className="input-control" value={(game.screenshots || []).join('\n')} onChange={(e) => setGames(games.map((item) => item.id === game.id ? { ...item, screenshots: csvLines(e.target.value) } : item))} placeholder="Screenshots per line" />
                    <input className="input-control" value={(game.features || []).join('\n')} onChange={(e) => setGames(games.map((item) => item.id === game.id ? { ...item, features: csvLines(e.target.value) } : item))} placeholder="Features per line" />
                    <input className="input-control" value={game.playStoreUrl || ''} onChange={(e) => setGames(games.map((item) => item.id === game.id ? { ...item, playStoreUrl: e.target.value } : item))} placeholder="Play Store URL" />
                    <div className="flex gap-2">
                      <button type="button" className="btn-primary" onClick={() => editGame(game)}>Save</button>
                      <button type="button" className="btn-outline" onClick={() => setEditingGameId('')}>Cancel</button>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="font-semibold text-white">{game.title}</p>
                    <p className="text-sm text-[var(--text-muted)]">{game.shortDescription}</p>
                    <div className="flex gap-2">
                      <button type="button" className="btn-outline" onClick={() => setEditingGameId(game.id)}>Edit</button>
                      <button type="button" className="btn-outline" onClick={() => deleteGame(game.id)}>Delete</button>
                    </div>
                  </>
                )}
              </article>
            ))}
          </div>
        </section>

        <section id="support" className="glass-card p-6 space-y-4">
          <h2 className="font-heading text-2xl text-white">Support</h2>
          <div className="grid gap-3">
            <input className="input-control" value={support.helpEmail} onChange={(e) => setSupport({ ...support, helpEmail: e.target.value })} placeholder="Support email" />
            <textarea className="input-control" rows="4" value={support.troubleshootingCsv} onChange={(e) => setSupport({ ...support, troubleshootingCsv: e.target.value })} placeholder="Troubleshooting per line" />
            <textarea className="input-control" rows="4" value={support.faqsCsv} onChange={(e) => setSupport({ ...support, faqsCsv: e.target.value })} placeholder="FAQ question|answer per line" />
          </div>
          <button type="button" className="btn-primary" onClick={saveSupport}>Save Support</button>
        </section>

        <section id="contact" className="glass-card p-6 space-y-4">
          <h2 className="font-heading text-2xl text-white">Contact</h2>
          <div className="grid gap-3 md:grid-cols-2">
            <input className="input-control" value={contact.headline} onChange={(e) => setContact({ ...contact, headline: e.target.value })} placeholder="Headline" />
            <input className="input-control" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} placeholder="Email" />
            <textarea className="input-control md:col-span-2" rows="3" value={contact.description} onChange={(e) => setContact({ ...contact, description: e.target.value })} placeholder="Description" />
            <input className="input-control" value={contact.location} onChange={(e) => setContact({ ...contact, location: e.target.value })} placeholder="Location" />
            <textarea className="input-control md:col-span-2" rows="4" value={contact.socialsCsv} onChange={(e) => setContact({ ...contact, socialsCsv: e.target.value })} placeholder="Socials platform|url per line" />
          </div>
          <button type="button" className="btn-primary" onClick={saveContact}>Save Contact</button>
        </section>

        <section id="privacy" className="glass-card p-6 space-y-4">
          <h2 className="font-heading text-2xl text-white">Privacy Policy</h2>
          <div className="grid gap-3">
            <input className="input-control" value={privacy.title} onChange={(e) => setPrivacy({ ...privacy, title: e.target.value })} placeholder="Title" />
            <textarea className="input-control" rows="3" value={privacy.description} onChange={(e) => setPrivacy({ ...privacy, description: e.target.value })} placeholder="Description" />
            <textarea className="input-control" rows="4" value={privacy.sectionsCsv} onChange={(e) => setPrivacy({ ...privacy, sectionsCsv: e.target.value })} placeholder="Heading|content per line" />
          </div>
          <button type="button" className="btn-primary" onClick={savePrivacy}>Save Privacy</button>
        </section>

        <section id="terms" className="glass-card p-6 space-y-4">
          <h2 className="font-heading text-2xl text-white">Terms & Conditions</h2>
          <div className="grid gap-3">
            <input className="input-control" value={terms.title} onChange={(e) => setTerms({ ...terms, title: e.target.value })} placeholder="Title" />
            <textarea className="input-control" rows="3" value={terms.description} onChange={(e) => setTerms({ ...terms, description: e.target.value })} placeholder="Description" />
            <textarea className="input-control" rows="4" value={terms.sectionsCsv} onChange={(e) => setTerms({ ...terms, sectionsCsv: e.target.value })} placeholder="Heading|content per line" />
          </div>
          <button type="button" className="btn-primary" onClick={saveTerms}>Save Terms</button>
        </section>

        <section id="images" className="glass-card p-6 space-y-4">
          <h2 className="font-heading text-2xl text-white">Images</h2>
          <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && uploadImage(e.target.files[0])} className="input-control" />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {images.map((image) => (
              <article key={image.id} className="glass-card p-3 space-y-3">
                <img src={image.url} alt={image.name} className="h-36 w-full rounded-xl object-cover" />
                <p className="truncate text-xs text-[var(--text-muted)]">{image.name}</p>
                <button type="button" className="btn-outline" onClick={() => deleteImage(image.id)}>Delete</button>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}

export default AdminDashboardPage
