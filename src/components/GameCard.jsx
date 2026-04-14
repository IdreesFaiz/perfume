import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'

const MotionArticle = motion.article
const MotionDiv = motion.div

function GameCard({ game }) {
  return (
    <MotionArticle
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.35 }}
      className="glass-card overflow-hidden"
    >
      <img src={game.thumbnail} alt={game.title} className="h-52 w-full object-cover" loading="lazy" />
      <div className="space-y-4 p-5">
        <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
          <span>{game.genre}</span>
          <span>{game.rating} / 5</span>
        </div>
        <h3 className="font-heading text-xl text-white">{game.title}</h3>
        <p className="text-sm text-[var(--text-muted)]">{game.shortDescription}</p>
        <div className="flex gap-3">
          <Link to={`/games/${game.slug}`} className="btn-primary">
            View Details
          </Link>
          <a
            href={game.playStoreUrl}
            target="_blank"
            rel="noreferrer"
            className="btn-outline"
          >
            Play Store
          </a>
        </div>
      </div>
    </MotionArticle>
  )
}

export function StatCard({ label, value }) {
  return (
    <MotionDiv
      initial={{ opacity: 0, scale: 0.9 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, amount: 0.3 }}
      className="glass-card p-6 text-center"
    >
      <p className="font-heading text-3xl text-white">{value}</p>
      <p className="mt-1 text-sm text-[var(--text-muted)]">{label}</p>
    </MotionDiv>
  )
}

export function FAQItem({ faq, openItem, onToggle }) {
  const isOpen = openItem === faq.id

  return (
    <article className="glass-card p-5">
      <button
        type="button"
        onClick={() => onToggle(faq.id)}
        className="flex w-full items-center justify-between gap-3 text-left"
      >
        <h3 className="font-semibold text-white">{faq.question}</h3>
        <span className="text-[var(--neon-cyan)]">{isOpen ? '-' : '+'}</span>
      </button>
      {isOpen ? <p className="mt-3 text-sm text-[var(--text-muted)]">{faq.answer}</p> : null}
    </article>
  )
}

export default GameCard
