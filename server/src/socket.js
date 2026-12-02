import {
  createRoom,
  getRoom,
  deleteRoom,
  addPlayer,
  findPlayerByName,
  removePlayer,
  startGame,
  submitAnswer,
  endQuestion,
  advance,
  skipCountdown,
  pauseGame,
  resumeGame,
  finishGame,
  serializeRoom
} from './rooms.js'
import { getQuiz } from './quizzes.js'

const MAX_NAME = 20
const MAX_CHAT = 240
export const REACTIONS = ['🔥', '😂', '🎉', '😮', '😱', '👏', '💡', '😍', '🤔', '😎']

const ok = (payload = {}) => ({ ok: true, ...payload })
const fail = (error) => ({ ok: false, error })

function cleanName(raw) {
  return String(raw ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_NAME)
}

function pushState(io, room) {
  const hostSocket = room.hostSocketId ? io.sockets.sockets.get(room.hostSocketId) : null
  if (hostSocket) hostSocket.emit('state', serializeRoom(room, { role: 'host' }))

  for (const player of room.players.values()) {
    if (!player.socketId) continue
    const socket = io.sockets.sockets.get(player.socketId)
    if (socket) socket.emit('state', serializeRoom(room, { role: 'player', playerId: player.id }))
  }
}

function hostRoom(socket) {
  const room = getRoom(socket.data.code)
  if (!room) return null
  if (room.hostSocketId !== socket.id) return null
  return room
}

function playerRoom(socket) {
  const room = getRoom(socket.data.code)
  if (!room) return null
  const player = socket.data.playerId ? room.players.get(socket.data.playerId) : null
  if (!player) return null
  return { room, player }
}

export function attachSocket(io) {
  io.on('connection', (socket) => {
    socket.on('room:create', (payload = {}, ack) => {
      try {
        const source = payload.quiz || getQuiz(payload.quizId)
        if (!source) return ack?.(fail('Quiz não encontrado.'))

        const room = createRoom({
          quiz: source,
          settings: payload.settings,
          hostSocketId: socket.id
        })
        socket.join(`r:${room.code}`)
        socket.data.code = room.code
        socket.data.role = 'host'

        ack?.(ok({ code: room.code, room: serializeRoom(room, { role: 'host' }) }))
        pushState(io, room)
      } catch (error) {
        ack?.(fail(error.message || 'Não foi possível criar a sala.'))
      }
    })

    socket.on('room:attach', ({ code } = {}, ack) => {
      const room = getRoom(code)
      if (!room) return ack?.(fail('Sala não encontrada.'))

      const currentHost = room.hostSocketId ? io.sockets.sockets.get(room.hostSocketId) : null
      if (currentHost && currentHost.id !== socket.id) {
        return ack?.(fail('Esta sala já está com um apresentador conectado.'))
      }

      room.hostSocketId = socket.id
      socket.join(`r:${room.code}`)
      socket.data.code = room.code
      socket.data.role = 'host'

      ack?.(ok({ code: room.code, room: serializeRoom(room, { role: 'host' }) }))
      pushState(io, room)
    })

    socket.on('room:join', ({ code, name } = {}, ack) => {
      const room = getRoom(code)
      if (!room) return ack?.(fail('Sala não encontrada. Check o código.'))
      if (room.status !== 'lobby') return ack?.(fail('A partida já começou.'))

      const clean = cleanName(name)
      if (clean.length < 2) return ack?.(fail('Escreva um nome com pelo menos 2 letras.'))

      const existing = findPlayerByName(room, clean)
      if (existing) {
        if (existing.connected) return ack?.(fail('Esse nome já está em uso nesta sala.'))
        existing.socketId = socket.id
        existing.connected = true
        socket.data.code = room.code
        socket.data.playerId = existing.id
        socket.data.role = 'player'
        socket.join(`r:${room.code}`)
        ack?.(ok({ code: room.code, playerId: existing.id, room: serializeRoom(room, { role: 'player', playerId: existing.id }) }))
        pushState(io, room)
        return
      }

      const player = addPlayer(room, { name: clean, socketId: socket.id })
      socket.data.code = room.code
      socket.data.playerId = player.id
      socket.data.role = 'player'
      socket.join(`r:${room.code}`)

      ack?.(ok({ code: room.code, playerId: player.id, room: serializeRoom(room, { role: 'player', playerId: player.id }) }))
      pushState(io, room)
    })

    socket.on('host:settings', (settings = {}, ack) => {
      const room = hostRoom(socket)
      if (!room) return ack?.(fail('Você não é o apresentador desta sala.'))
      if (room.status !== 'lobby') return ack?.(fail('As configurações só mudam antes de começar.'))

      if (Number.isFinite(Number(settings.questionTime))) {
        room.settings.questionTime = Math.min(60, Math.max(5, Number(settings.questionTime)))
      }
      if (Number.isFinite(Number(settings.revealTime))) {
        room.settings.revealTime = Math.min(60, Math.max(3, Number(settings.revealTime)))
      }
      if (typeof settings.autoAdvance === 'boolean') room.settings.autoAdvance = settings.autoAdvance
      if (typeof settings.countdown === 'boolean') room.settings.countdown = settings.countdown
      if (typeof settings.sound === 'boolean') room.settings.sound = settings.sound

      ack?.(ok())
      pushState(io, room)
    })

    socket.on('host:start', (_payload, ack) => {
      const room = hostRoom(socket)
      if (!room) return ack?.(fail('Você não é o apresentador desta sala.'))
      if (room.status !== 'lobby') return ack?.(fail('A partida já começou.'))
      if (!room.players.size) return ack?.(fail('Esperando pelo menos um jogador para começar.'))
      if (!room.quiz.questions.length) return ack?.(fail('Este quiz não tem perguntas válidas.'))

      startGame(room)
      ack?.(ok())
      pushState(io, room)
    })

    socket.on('host:reveal', (_payload, ack) => {
      const room = hostRoom(socket)
      if (!room) return ack?.(fail('Você não é o apresentador desta sala.'))
      if (room.status === 'countdown') {
        skipCountdown(room)
      } else if (room.status === 'question') {
        endQuestion(room, 'host')
      } else {
        return ack?.(fail('Não há pergunta em andamento.'))
      }
      ack?.(ok())
      pushState(io, room)
    })

    socket.on('host:next', (_payload, ack) => {
      const room = hostRoom(socket)
      if (!room) return ack?.(fail('Você não é o apresentador desta sala.'))
      advance(room)
      ack?.(ok())
      pushState(io, room)
    })

    socket.on('host:pause', (_payload, ack) => {
      const room = hostRoom(socket)
      if (!room) return ack?.(fail('Você não é o apresentador desta sala.'))
      pauseGame(room)
      ack?.(ok())
      pushState(io, room)
    })

    socket.on('host:resume', (_payload, ack) => {
      const room = hostRoom(socket)
      if (!room) return ack?.(fail('Você não é o apresentador desta sala.'))
      resumeGame(room)
      ack?.(ok())
      pushState(io, room)
    })

    socket.on('host:kick', ({ playerId } = {}, ack) => {
      const room = hostRoom(socket)
      if (!room) return ack?.(fail('Você não é o apresentador desta sala.'))
      if (!room.players.has(playerId)) return ack?.(fail('Jogador não encontrado.'))

      const player = room.players.get(playerId)
      const target = player.socketId ? io.sockets.sockets.get(player.socketId) : null
      if (target) {
        target.emit('kicked', { reason: 'O apresentador removeu você da sala.' })
        target.leave(`r:${room.code}`)
      }
      removePlayer(room, playerId)
      ack?.(ok())
      pushState(io, room)
    })

    socket.on('host:end', (_payload, ack) => {
      const room = hostRoom(socket)
      if (!room) return ack?.(fail('Você não é o apresentador desta sala.'))
      if (room.status === 'lobby') {
        deleteRoom(room.code)
        socket.emit('room:closed', { reason: 'A sala foi encerrada.' })
        socket.leave(`r:${room.code}`)
        socket.data.code = null
        ack?.(ok({ closed: true }))
        return
      }
      finishGame(room)
      ack?.(ok())
      pushState(io, room)
    })

    socket.on('player:answer', ({ answerIndex } = {}, ack) => {
      const ctx = playerRoom(socket)
      if (!ctx) return ack?.(fail('Você não está em uma sala.'))
      const { room, player } = ctx
      if (room.status !== 'question') return ack?.(fail('A pergunta não está aberta.'))
      if (room.paused) return ack?.(fail('A partida está pausada.'))
      if (room.answers.has(player.id)) return ack?.(fail('Você já respondeu esta pergunta.'))

      const accepted = submitAnswer(room, player.id, Number(answerIndex))
      if (!accepted) return ack?.(fail('Resposta inválida.'))

      ack?.(ok())
      pushState(io, room)
    })

    socket.on('player:avatar', ({ avatar } = {}, ack) => {
      const ctx = playerRoom(socket)
      if (!ctx) return ack?.(fail('Você não está em uma sala.'))
      const clean = String(avatar ?? '').slice(0, 4)
      if (clean) ctx.player.avatar = clean
      ack?.(ok())
      pushState(io, ctx.room)
    })

    socket.on('player:leave', (_payload, ack) => {
      const ctx = playerRoom(socket)
      if (ctx) {
        ctx.player.connected = false
        ctx.player.socketId = null
        socket.leave(`r:${ctx.room.code}`)
        pushState(io, ctx.room)
      }
      socket.data.code = null
      socket.data.playerId = null
      ack?.(ok())
    })

    socket.on('chat:send', ({ text } = {}, ack) => {
      const room = getRoom(socket.data.code)
      if (!room) return ack?.(fail('Você não está em uma sala.'))
      const message = String(text ?? '').replace(/\s+/g, ' ').trim().slice(0, MAX_CHAT)
      if (!message) return ack?.(fail('Mensagem vazia.'))

      const from =
        socket.data.role === 'host'
          ? 'Apresentador'
          : room.players.get(socket.data.playerId)?.name ?? 'Anônimo'

      io.to(`r:${room.code}`).emit('chat', {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        from,
        text: message,
        ts: Date.now()
      })
      ack?.(ok())
    })

    socket.on('reaction', ({ emoji } = {}, ack) => {
      const room = getRoom(socket.data.code)
      if (!room) return ack?.(fail('Você não está em uma sala.'))
      const face = REACTIONS.includes(emoji) ? emoji : null
      if (!face) return ack?.(fail('Reação desconhecida.'))

      const from =
        socket.data.role === 'host'
          ? 'Apresentador'
          : room.players.get(socket.data.playerId)?.name ?? 'Anônimo'

      io.to(`r:${room.code}`).emit('reaction', { from, emoji: face, ts: Date.now() })
      ack?.(ok())
    })

    socket.on('disconnect', () => {
      const room = getRoom(socket.data.code)
      if (!room) return

      if (room.hostSocketId === socket.id) {
        room.hostSocketId = null
      }
      const player = socket.data.playerId ? room.players.get(socket.data.playerId) : null
      if (player) {
        player.connected = false
        player.socketId = null
      }
      pushState(io, room)
    })
  })
}
