import { useEffect, useState } from 'react'
import GameCard from '../components/GameCard'
import SectionHeader from '../components/SectionHeader'
import { apiClient } from '../api/client'
import { games as fallbackGames } from '../data/games'

function GamesPage() {
  const [games, setGames] = useState(fallbackGames)

  useEffect(() => {
    apiClient.get('/public/games').then(setGames).catch(() => null)
  }, [])

  return (
    <div>
      <SectionHeader
        eyebrow="Portfolio"
        title="Our Mobile Games"
        description="Explore our published games on Google Play. Each title is built with performance, retention, and player trust in mind."
      />
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {(games || fallbackGames).map((game) => (
          <GameCard key={game.id} game={game} />
        ))}
      </div>
    </div>
  )
}

export default GamesPage
