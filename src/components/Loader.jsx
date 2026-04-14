import { motion } from 'framer-motion'

const MotionSpan = motion.span

function Loader({ fullscreen = false }) {
  return (
    <div
      className={`${
        fullscreen
          ? 'fixed inset-0 z-50'
          : 'flex min-h-[50vh] w-full'
      } flex items-center justify-center`}
    >
      <div className="glass-card p-8 text-center">
        <div className="mx-auto flex gap-2">
          {[0, 1, 2].map((dot) => (
            <MotionSpan
              key={dot}
              className="h-3 w-3 rounded-full bg-[var(--neon-cyan)]"
              animate={{ y: [0, -8, 0], opacity: [0.5, 1, 0.5] }}
              transition={{
                duration: 0.8,
                repeat: Number.POSITIVE_INFINITY,
                delay: dot * 0.1,
              }}
            />
          ))}
        </div>
        <p className="mt-4 text-sm text-[var(--text-muted)]">Loading the battlestation...</p>
      </div>
    </div>
  )
}

export default Loader
