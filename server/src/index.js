import dotenv from 'dotenv'
import express from 'express'
import cors from 'cors'
import jwt from 'jsonwebtoken'
import multer from 'multer'
import path from 'path'
import fs from 'fs'
import slugify from 'slugify'
import { fileURLToPath } from 'url'
import { authRequired } from './middleware/auth.js'
import { readStore, writeStore } from './data/store.js'

dotenv.config({ path: path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '.env') })

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const app = express()
const PORT = process.env.PORT || 4000
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173'
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me'
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@gmail.com'
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123@'
const uploadsDir = path.join(__dirname, '..', 'uploads')

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true })
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const stamp = Date.now()
    const safeName = file.originalname.replace(/\s+/g, '-').toLowerCase()
    cb(null, `${stamp}-${safeName}`)
  },
})

const upload = multer({ storage })

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true)
      const isExact = origin === CLIENT_ORIGIN
      const isLocalhost = /^https?:\/\/localhost:\d+$/.test(origin)
      if (isExact || isLocalhost) return callback(null, true)
      return callback(new Error('Not allowed by CORS'))
    },
    credentials: true,
  }),
)
app.use(express.json({ limit: '2mb' }))
app.use('/uploads', express.static(uploadsDir))

const slugifyGame = (title) => slugify(title || `game-${Date.now()}`, { lower: true, strict: true })
const sendStore = (res, key) => res.json(readStore()[key])

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'xyz-games-studio-api' })
})

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body

  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    return res.status(500).json({ message: 'Admin credentials are not configured on server.' })
  }

  if (email !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
    return res.status(401).json({ message: 'Invalid credentials.' })
  }

  const token = jwt.sign({ email, role: 'admin' }, JWT_SECRET, { expiresIn: '10h' })
  return res.json({ token, admin: { email, role: 'admin' } })
})

app.get('/api/auth/me', authRequired, (req, res) => {
  res.json({ admin: req.user })
})

// Public endpoints
app.get('/api/public/site', (_req, res) => sendStore(res, 'site'))
app.get('/api/public/home', (_req, res) => sendStore(res, 'home'))
app.get('/api/public/about', (_req, res) => {
  const store = readStore()
  res.json({ ...store.about, team: store.team })
})
app.get('/api/public/games', (_req, res) => sendStore(res, 'games'))
app.get('/api/public/games/:slug', (req, res) => {
  const store = readStore()
  const game = store.games.find((item) => item.slug === req.params.slug)
  if (!game) return res.status(404).json({ message: 'Game not found.' })
  return res.json(game)
})
app.get('/api/public/support', (_req, res) => sendStore(res, 'support'))
app.get('/api/public/contact', (_req, res) => sendStore(res, 'contact'))
app.get('/api/public/privacy', (_req, res) => sendStore(res, 'privacy'))
app.get('/api/public/terms', (_req, res) => sendStore(res, 'terms'))

app.post('/api/public/contact-message', (req, res) => {
  const { name, email, message } = req.body
  if (!name || !email || !message) {
    return res.status(400).json({ message: 'Name, email, and message are required.' })
  }
  return res.status(201).json({ message: 'Message received. Our team will contact you soon.' })
})

app.use('/api/admin', authRequired)

app.get('/api/admin/site', (_req, res) => sendStore(res, 'site'))
app.put('/api/admin/site', (req, res) => {
  const store = readStore()
  store.site = { ...store.site, ...req.body }
  writeStore(store)
  res.json(store.site)
})

app.get('/api/admin/home', (_req, res) => sendStore(res, 'home'))
app.put('/api/admin/home', (req, res) => {
  const store = readStore()
  store.home = { ...store.home, ...req.body }
  writeStore(store)
  res.json(store.home)
})

app.get('/api/admin/about', (_req, res) => sendStore(res, 'about'))
app.put('/api/admin/about', (req, res) => {
  const store = readStore()
  store.about = { ...store.about, ...req.body }
  writeStore(store)
  res.json(store.about)
})

app.get('/api/admin/team', (_req, res) => sendStore(res, 'team'))
app.post('/api/admin/team', (req, res) => {
  const store = readStore()
  const member = { id: `tm-${Date.now()}`, ...req.body }
  store.team.push(member)
  writeStore(store)
  res.status(201).json(member)
})
app.put('/api/admin/team/:id', (req, res) => {
  const store = readStore()
  const index = store.team.findIndex((item) => item.id === req.params.id)
  if (index === -1) return res.status(404).json({ message: 'Team member not found.' })
  store.team[index] = { ...store.team[index], ...req.body }
  writeStore(store)
  res.json(store.team[index])
})
app.delete('/api/admin/team/:id', (req, res) => {
  const store = readStore()
  const next = store.team.filter((item) => item.id !== req.params.id)
  if (next.length === store.team.length) return res.status(404).json({ message: 'Team member not found.' })
  store.team = next
  writeStore(store)
  res.status(204).send()
})

app.get('/api/admin/games', (_req, res) => sendStore(res, 'games'))
app.post('/api/admin/games', (req, res) => {
  const store = readStore()
  const game = {
    id: `g-${Date.now()}`,
    slug: req.body.slug || slugifyGame(req.body.title),
    title: req.body.title,
    shortDescription: req.body.shortDescription || '',
    fullDescription: req.body.fullDescription || '',
    features: req.body.features || [],
    downloads: req.body.downloads || '',
    rating: Number(req.body.rating || 0),
    genre: req.body.genre || '',
    thumbnail: req.body.thumbnail || '',
    screenshots: req.body.screenshots || [],
    playStoreUrl: req.body.playStoreUrl || ''
  }
  store.games.push(game)
  writeStore(store)
  res.status(201).json(game)
})
app.put('/api/admin/games/:id', (req, res) => {
  const store = readStore()
  const index = store.games.findIndex((item) => item.id === req.params.id)
  if (index === -1) return res.status(404).json({ message: 'Game not found.' })
  store.games[index] = { ...store.games[index], ...req.body, slug: req.body.title ? slugifyGame(req.body.title) : store.games[index].slug }
  writeStore(store)
  res.json(store.games[index])
})
app.delete('/api/admin/games/:id', (req, res) => {
  const store = readStore()
  const next = store.games.filter((item) => item.id !== req.params.id)
  if (next.length === store.games.length) return res.status(404).json({ message: 'Game not found.' })
  store.games = next
  writeStore(store)
  res.status(204).send()
})

app.get('/api/admin/support', (_req, res) => sendStore(res, 'support'))
app.put('/api/admin/support', (req, res) => {
  const store = readStore()
  store.support = { ...store.support, ...req.body }
  writeStore(store)
  res.json(store.support)
})

app.get('/api/admin/contact', (_req, res) => sendStore(res, 'contact'))
app.put('/api/admin/contact', (req, res) => {
  const store = readStore()
  store.contact = { ...store.contact, ...req.body }
  writeStore(store)
  res.json(store.contact)
})

app.get('/api/admin/privacy', (_req, res) => sendStore(res, 'privacy'))
app.put('/api/admin/privacy', (req, res) => {
  const store = readStore()
  store.privacy = { ...store.privacy, ...req.body }
  writeStore(store)
  res.json(store.privacy)
})

app.get('/api/admin/terms', (_req, res) => sendStore(res, 'terms'))
app.put('/api/admin/terms', (req, res) => {
  const store = readStore()
  store.terms = { ...store.terms, ...req.body }
  writeStore(store)
  res.json(store.terms)
})

app.get('/api/admin/images', (_req, res) => sendStore(res, 'images'))
app.post('/api/admin/upload', upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No image uploaded.' })
  const imageUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`
  const store = readStore()
  const entry = { id: `img-${Date.now()}`, url: imageUrl, name: req.file.filename }
  store.images.push(entry)
  writeStore(store)
  res.status(201).json(entry)
})
app.delete('/api/admin/images/:id', (req, res) => {
  const store = readStore()
  const target = store.images.find((item) => item.id === req.params.id)
  if (!target) return res.status(404).json({ message: 'Image not found.' })
  store.images = store.images.filter((item) => item.id !== req.params.id)
  writeStore(store)
  res.status(204).send()
})

app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`)
})
