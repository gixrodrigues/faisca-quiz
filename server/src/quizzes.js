import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { randomUUID } from 'node:crypto'
import { SEED_QUIZZES } from './seed-quizzes.js'
import { normalizeQuiz } from './rooms.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.resolve(__dirname, '../data')
const CUSTOM_FILE = path.join(DATA_DIR, 'custom-quizzes.json')

const cache = new Map()

function ensureDataDir() {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true })
  } catch {
    /* sistema somente leitura: seguimos sem persistência em disco */
  }
}

function readCustom() {
  ensureDataDir()
  try {
    const raw = fs.readFileSync(CUSTOM_FILE, 'utf8')
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeCustom(list) {
  ensureDataDir()
  try {
    fs.writeFileSync(CUSTOM_FILE, JSON.stringify(list, null, 2), 'utf8')
    return true
  } catch {
    return false
  }
}

function seed() {
  // As seeds passam pela mesma normalização usada ao criar a sala, então a
  // API sempre devolve o mesmo formato (correct como lista de índices).
  for (const quiz of SEED_QUIZZES) cache.set(quiz.id, normalizeQuiz({ ...quiz, source: 'seed' }))
}

function refreshCustom() {
  for (const [id, quiz] of cache) if (quiz.source === 'custom') cache.delete(id)
  for (const quiz of readCustom()) {
    cache.set(quiz.id, { ...quiz, source: 'custom' })
  }
}

seed()
refreshCustom()

export function listQuizzes() {
  refreshCustom()
  return [...cache.values()].map((q) => ({
    id: q.id,
    title: q.title,
    description: q.description,
    emoji: q.emoji,
    category: q.category,
    source: q.source,
    questionCount: q.questions?.length ?? 0,
    questions: q.questions
  }))
}

export function getQuiz(id) {
  if (!id) return null
  return cache.get(String(id)) || null
}

export function saveCustomQuiz(input) {
  const normalized = normalizeQuiz({ ...input, id: input?.id || `meu-${randomUUID().slice(0, 8)}` })
  normalized.source = 'custom'
  if (!normalized.questions.length) throw new Error('O quiz precisa de pelo menos uma pergunta válida.')

  const list = readCustom()
  const index = list.findIndex((q) => q.id === normalized.id)
  if (index >= 0) list[index] = normalized
  else list.push(normalized)

  writeCustom(list)
  cache.set(normalized.id, normalized)
  return normalized
}

export function deleteCustomQuiz(id) {
  const list = readCustom()
  const next = list.filter((q) => q.id !== id)
  const changed = next.length !== list.length
  if (changed) writeCustom(next)
  cache.delete(id)
  return changed
}
