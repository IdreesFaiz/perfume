import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const STORE_FILE = path.join(__dirname, 'store.json')

export function readStore() {
  const raw = fs.readFileSync(STORE_FILE, 'utf8')
  return JSON.parse(raw)
}

export function writeStore(payload) {
  fs.writeFileSync(STORE_FILE, JSON.stringify(payload, null, 2), 'utf8')
}
