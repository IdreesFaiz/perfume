import { Link } from 'react-router-dom'

function NotFoundPage() {
  return (
    <div className="glass-card p-10 text-center">
      <p className="text-xs uppercase tracking-[0.3em] text-[var(--neon-cyan)]">404</p>
      <h1 className="mt-3 font-heading text-4xl text-white">Page Not Found</h1>
      <p className="mt-3 text-[var(--text-muted)]">The page you requested does not exist.</p>
      <Link to="/" className="btn-primary mt-6 inline-flex">
        Go Back Home
      </Link>
    </div>
  )
}

export default NotFoundPage
