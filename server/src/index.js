import http from 'node:http'
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import express from 'express'
import { Server } from 'socket.io'
import { attachSocket } from './socket.js'
import { listQuizzes, getQuiz, saveCustomQuiz, deleteCustomQuiz } from './quizzes.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PORT = Number(process.env.PORT) || 3001

const app = express()
app.use(express.json({ limit: '1mb' }))

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, serverNow: Date.now() })
})

app.get('/api/quizzes', (_req, res) => {
  res.json({ quizzes: listQuizzes() })
})

app.get('/api/quizzes/:id', (req, res) => {
  const quiz = getQuiz(req.params.id)
  if (!quiz) return res.status(404).json({ error: 'Quiz não encontrado.' })
  res.json({ quiz })
})

app.post('/api/quizzes', (req, res) => {
  try {
    const quiz = saveCustomQuiz(req.body?.quiz ?? req.body)
    res.status(201).json({ quiz })
  } catch (error) {
    res.status(400).json({ error: error.message || 'Não foi possível salvar o quiz.' })
  }
})

app.delete('/api/quizzes/:id', (req, res) => {
  const removed = deleteCustomQuiz(req.params.id)
  res.status(removed ? 200 : 404).json({ ok: removed })
})

const clientDist = path.resolve(__dirname, '../../client/dist')
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist))
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/socket.io')) return next()
    res.sendFile(path.join(clientDist, 'index.html'))
  })
}

const server = http.createServer(app)
const io = new Server(server, {
  cors: { origin: true, methods: ['GET', 'POST'] }
})

attachSocket(io)

server.listen(PORT, () => {
  console.log(`🔌 Mapara — API e salas em http://localhost:${PORT}`)
})
