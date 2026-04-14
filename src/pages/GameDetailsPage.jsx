import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { apiClient } from '../api/client'
import SectionHeader from '../components/SectionHeader'
import { games as fallbackGames } from '../data/games'

function GameDetailsPage() {
  const { slug } = useParams()
  const [game, setGame] = useState(null)
  const [activeShot, setActiveShot] = useState(0)

  useEffect(() => {
    apiClient.get(`/public/games/${slug}`).then(setGame).catch(() => {
      setGame(fallbackGames.find((item) => item.slug === slug) || null)
    })
  }, [slug])

  if (!game) {
    return (
      <div className="glass-card p-8 text-center">
        <h2 className="font-heading text-3xl text-white">Game not found</h2>
        <p className="mt-2 text-[var(--text-muted)]">Please return to our portfolio and pick a valid title.</p>
        <Link to="/games" className="btn-primary mt-6 inline-flex">
          Back to Games
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-10">
      <SectionHeader
        eyebrow={game.genre}
        title={game.title}
        description={game.fullDescription}
      />

      <section className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <article className="glass-card overflow-hidden p-3">
          <img
            src={game.screenshots[activeShot]}
            alt={`${game.title} screenshot ${activeShot + 1}`}
            className="h-[320px] w-full rounded-xl object-cover sm:h-[420px]"
          />
          <div className="mt-3 grid grid-cols-3 gap-3">
            {game.screenshots.map((shot, index) => (
              <button
                key={shot}
                type="button"
                onClick={() => setActiveShot(index)}
                className={`overflow-hidden rounded-lg border ${
                  activeShot === index
                    ? 'border-[var(--neon-cyan)]'
                    : 'border-transparent'
                }`}
              >
                <img src={shot} alt={`${game.title} preview ${index + 1}`} className="h-20 w-full object-cover" />
              </button>
            ))}
          </div>
        </article>

        <aside className="space-y-4">
          <article className="glass-card p-6">
            <p className="text-sm text-[var(--text-muted)]">Downloads</p>
            <p className="font-heading text-3xl text-white">{game.downloads}</p>
          </article>
          <article className="glass-card p-6">
            <p className="text-sm text-[var(--text-muted)]">Rating</p>
            <p className="font-heading text-3xl text-white">{game.rating} / 5</p>
          </article>
          <article className="glass-card p-6">
            <h3 className="font-semibold text-white">Key Features</h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-[var(--text-muted)]">
              {game.features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
            <a
              href={game.playStoreUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-primary mt-5 inline-flex w-full justify-center"
            >
              Download on Play Store
            </a>
          </article>
        </aside>
      </section>
    </div>
  )
}

export default GameDetailsPage
