import { motion } from 'framer-motion'

const MotionDiv = motion.div

function SectionHeader({ eyebrow, title, description }) {
  return (
    <MotionDiv
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.5 }}
      className="mb-8"
    >
      {eyebrow ? <p className="mb-2 text-xs uppercase tracking-[0.3em] text-[var(--neon-cyan)]">{eyebrow}</p> : null}
      <h2 className="font-heading text-3xl text-white sm:text-4xl">{title}</h2>
      {description ? <p className="mt-3 max-w-2xl text-[var(--text-muted)]">{description}</p> : null}
    </MotionDiv>
  )
}

export default SectionHeader
