import { randomInt, randomUUID } from 'node:crypto'
import { computeScore } from './scoring.js'

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const CODE_LENGTH = 5

export const DEFAULT_SETTINGS = {
  questionTime: 25, // segundos por pergunta
  revealTime: 16, // segundos na tela de resultado
  autoAdvance: true, // avança sozinho após o resultado
  countdown: true, // contagem regressiva 3-2-1
  sound: true
}

export const AVATARS = [
  '🦊', '🐼', '🦉', '🐙', '🦖', '🐝', '🐳', '🦄', '🐨', '🐯',
  '🐸', '🦁', '🐵', '🐷', '🐸', '🦋', '🐢', '🦉', '🐙', '🦔',
  '🍕', '🌮', '🍩', '🎸', '🚀', '⚡', '🎯', '🏆', '🎪', '🌈'
]

const rooms = new Map()
const timers = new Map()

/* ---------------------------------------------------------------- timers */

function bucket(room) {
  if (!timers.has(room.code)) timers.set(room.code, {})
  return timers.get(room.code)
}

function setTimer(room, kind, fn, ms) {
  clearTimer(room, kind)
  bucket(room)[kind] = setTimeout(fn, Math.max(0, ms))
}

function clearTimer(room, kind) {
  const b = timers.get(room.code)
  if (b && b[kind]) {
    clearTimeout(b[kind])
    b[kind] = null
  }
}

function clearAllTimers(room) {
  clearTimer(room, 'question')
  clearTimer(room, 'reveal')
}

/* ----------------------------------------------------------------- rooms */

export function newRoomCode() {
  for (let attempt = 0; attempt < 80; attempt++) {
    let code = ''
    for (let i = 0; i < CODE_LENGTH; i++) code += CODE_CHARS[randomInt(CODE_CHARS.length)]
    if (!rooms.has(code)) return code
  }
  return `Q${Date.now().toString(36).toUpperCase().slice(-4)}`
}

export function getRoom(code) {
  if (!code) return null
  return rooms.get(String(code).toUpperCase()) || null
}

export function createRoom({ quiz, settings, hostSocketId }) {
  const code = newRoomCode()
  const room = {
    code,
    quiz: normalizeQuiz(quiz),
    settings: { ...DEFAULT_SETTINGS, ...(settings || {}) },
    status: 'lobby', // lobby | question | reveal | final
    hostSocketId,
    players: new Map(),
    questionIndex: -1,
    questionStartedAt: null,
    questionEndsAt: null,
    questionDurationMs: 0,
    countdownEndsAt: null,
    answers: new Map(),
    correctIndexes: [],
    roundStats: null,
    history: [],
    summary: null,
    paused: false,
    pausedRemainingMs: null,
    createdAt: Date.now()
  }
  rooms.set(code, room)
  return room
}

export function deleteRoom(code) {
  const room = getRoom(code)
  if (!room) return
  clearAllTimers(room)
  timers.delete(code)
  rooms.delete(room.code)
}

export function normalizeQuiz(quiz) {
  const questions = (quiz?.questions || [])
    .map((q, qi) => {
      const answers = (q.answers || [])
        .map((a, ai) => ({
          text: String(typeof a === 'string' ? a : a?.text ?? '').slice(0, 120),
          emoji: typeof a === 'string' ? '' : String(a?.emoji ?? '').slice(0, 8)
        }))
        .filter((a) => a.text.trim().length > 0)
        .slice(0, 6)

      const rawCorrect = q.correct
      const correct = Array.isArray(rawCorrect)
        ? rawCorrect.filter((i) => Number.isInteger(i) && i >= 0 && i < answers.length)
        : Number.isInteger(rawCorrect) && rawCorrect >= 0 && rawCorrect < answers.length
          ? [rawCorrect]
          : []

      return {
        id: q.id || `q${qi + 1}-${randomUUID().slice(0, 6)}`,
        text: String(q.text ?? '').slice(0, 300),
        emoji: String(q.emoji ?? '').slice(0, 8),
        answers,
        correct,
        explanation: String(q.explanation ?? '').slice(0, 400),
        time: Math.min(60, Math.max(5, Number(q.time) || 0)) || undefined
      }
    })
    .filter((q) => q.text.trim().length > 0 && q.answers.length >= 2 && q.correct.length > 0)

  return {
    id: quiz?.id || `custom-${Date.now().toString(36)}`,
    title: String(quiz?.title ?? 'Quiz sem título').slice(0, 80),
    description: String(quiz?.description ?? '').slice(0, 200),
    emoji: String(quiz?.emoji ?? '✨').slice(0, 8),
    category: String(quiz?.category ?? 'Geral').slice(0, 40),
    source: quiz?.source || 'custom',
    questions: questions.slice(0, 60)
  }
}

/* --------------------------------------------------------------- players */

export function addPlayer(room, { name, socketId }) {
  const player = {
    id: randomUUID(),
    socketId,
    name,
    avatar: AVATARS[room.players.size % AVATARS.length],
    score: 0,
    streak: 0,
    bestStreak: 0,
    correct: 0,
    answered: 0,
    connected: true,
    joinedAt: Date.now(),
    answerTimes: []
  }
  room.players.set(player.id, player)
  return player
}

export function findPlayerByName(room, name) {
  const key = name.trim().toLowerCase()
  for (const p of room.players.values()) {
    if (p.name.trim().toLowerCase() === key) return p
  }
  return null
}

export function removePlayer(room, playerId) {
  room.players.delete(playerId)
}

/* ----------------------------------------------------------------- game */

export function startGame(room) {
  if (!room.quiz.questions.length) return false
  if (room.status !== 'lobby') return false
  room.questionIndex = 0
  scheduleQuestionStart(room)
  return true
}

// A contagem 3-2-1 acontece antes da pergunta abrir: os jogadores leem o
// enunciado sem poder responder ainda.
function scheduleQuestionStart(room) {
  const q = room.quiz.questions[room.questionIndex]
  const seconds = Math.min(60, Math.max(5, q.time || room.settings.questionTime))
  room.questionDurationMs = seconds * 1000
  room.questionStartedAt = null
  room.questionEndsAt = null
  room.countdownEndsAt = null
  room.answers.clear()
  room.correctIndexes = [...q.correct]
  room.roundStats = null
  room.paused = false
  room.pausedRemainingMs = null

  const ms = room.settings.countdown ? 3000 : 0
  room.status = 'countdown'
  room.countdownEndsAt = Date.now() + ms

  if (ms > 0) setTimer(room, 'question', () => beginQuestion(room), ms)
  else beginQuestion(room)
}

function beginQuestion(room) {
  const q = room.quiz.questions[room.questionIndex]
  const seconds = Math.min(60, Math.max(5, q.time || room.settings.questionTime))
  room.questionDurationMs = seconds * 1000
  room.status = 'question'
  room.questionStartedAt = Date.now()
  room.questionEndsAt = Date.now() + room.questionDurationMs
  room.countdownEndsAt = null
  scheduleQuestionEnd(room)
}

function scheduleQuestionEnd(room) {
  setTimer(room, 'question', () => endQuestion(room, 'timeout'), room.questionEndsAt - Date.now())
}

export function submitAnswer(room, playerId, answerIndex) {
  if (room.status !== 'question' || room.paused) return false
  if (!room.players.has(playerId)) return false
  if (room.answers.has(playerId)) return false
  const q = room.quiz.questions[room.questionIndex]
  if (!q || !Number.isInteger(answerIndex) || answerIndex < 0 || answerIndex >= q.answers.length) return false

  room.answers.set(playerId, { answerIndex, at: Date.now() })
  return true
}

export function endQuestion(room, reason = 'host') {
  if (room.status !== 'question') return false
  clearTimer(room, 'question')

  const correctIndexes = [...room.correctIndexes]
  const distribution = new Array(room.quiz.questions[room.questionIndex]?.answers.length || 0).fill(0)
  const awards = {}

  for (const player of room.players.values()) {
    const answer = room.answers.get(player.id)
    if (!answer) {
      player.streak = 0
      continue
    }
    distribution[answer.answerIndex] = (distribution[answer.answerIndex] || 0) + 1

    const isCorrect = correctIndexes.includes(answer.answerIndex)
    const score = computeScore({
      isCorrect,
      elapsedMs: answer.at - room.questionStartedAt,
      durationMs: room.questionDurationMs,
      streakBefore: player.streak
    })

    player.score += score.points
    player.answered += 1
    player.answerTimes.push(answer.at - room.questionStartedAt)

    if (isCorrect) {
      player.streak += 1
      player.correct += 1
      player.bestStreak = Math.max(player.bestStreak, player.streak)
    } else {
      player.streak = 0
    }

    awards[player.id] = {
      ...score,
      isCorrect,
      answerIndex: answer.answerIndex,
      elapsedMs: answer.at - room.questionStartedAt,
      newStreak: player.streak
    }
  }

  const q = room.quiz.questions[room.questionIndex]
  room.roundStats = {
    reason,
    questionIndex: room.questionIndex,
    correctIndexes,
    distribution,
    awards,
    answeredCount: room.answers.size
  }
  room.history.push({
    index: room.questionIndex,
    text: q?.text ?? '',
    emoji: q?.emoji ?? '',
    correctIndexes,
    distribution,
    answeredCount: room.answers.size,
    total: room.players.size
  })

  room.status = 'reveal'
  if (room.settings.autoAdvance) {
    setTimer(room, 'reveal', () => advance(room), Math.max(3000, room.settings.revealTime * 1000))
  }
  return true
}

export function advance(room) {
  if (room.status === 'countdown') {
    clearTimer(room, 'question')
    beginQuestion(room)
    return endQuestion(room, 'host')
  }
  if (room.status === 'question') return endQuestion(room, 'host')
  if (room.status !== 'reveal') return false
  clearTimer(room, 'reveal')

  if (room.questionIndex + 1 >= room.quiz.questions.length) {
    finishGame(room)
    return true
  }
  room.questionIndex += 1
  scheduleQuestionStart(room)
  return true
}

export function finishGame(room) {
  clearAllTimers(room)
  room.status = 'final'
  room.paused = false

  const totalAnswers = [...room.players.values()].reduce((sum, p) => sum + p.answered, 0)
  const totalCorrect = [...room.players.values()].reduce((sum, p) => sum + p.correct, 0)
  const allTimes = [...room.players.values()].flatMap((p) => p.answerTimes)

  room.summary = {
    totalQuestions: room.quiz.questions.length,
    totalAnswers,
    totalCorrect,
    accuracy: totalAnswers ? totalCorrect / totalAnswers : 0,
    averageTimeMs: allTimes.length ? allTimes.reduce((a, b) => a + b, 0) / allTimes.length : 0,
    fastestAnswerMs: allTimes.length ? Math.min(...allTimes) : 0,
    bestStreak: [...room.players.values()].reduce((max, p) => Math.max(max, p.bestStreak), 0)
  }
  return true
}

export function skipCountdown(room) {
  if (room.status !== 'countdown') return false
  clearTimer(room, 'question')
  beginQuestion(room)
  return true
}

export function pauseGame(room) {  if (room.status !== 'question' || room.paused) return false
  room.paused = true
  room.pausedRemainingMs = Math.max(0, room.questionEndsAt - Date.now())
  clearTimer(room, 'question')
  return true
}

export function resumeGame(room) {
  if (!room.paused || room.status !== 'question') return false
  room.paused = false
  room.questionEndsAt = Date.now() + (room.pausedRemainingMs ?? 10000)
  room.pausedRemainingMs = null
  scheduleQuestionEnd(room)
  return true
}

/* ----------------------------------------------------------- serialize */

export function leaderboard(room, limit = 10) {
  return [...room.players.values()]
    .sort((a, b) => b.score - a.score || a.joinedAt - b.joinedAt)
    .slice(0, limit)
    .map((p, i) => ({
      rank: i + 1,
      id: p.id,
      name: p.name,
      avatar: p.avatar,
      score: p.score,
      streak: p.streak,
      bestStreak: p.bestStreak,
      correct: p.correct,
      answered: p.answered,
      connected: p.connected
    }))
}

function publicQuestion(room) {
  const q = room.quiz.questions[room.questionIndex]
  if (!q) return null
  const reveal = room.status === 'reveal' || room.status === 'final'
  return {
    index: room.questionIndex,
    total: room.quiz.questions.length,
    id: q.id,
    text: q.text,
    emoji: q.emoji,
    answers: q.answers.map((a, i) => ({
      index: i,
      text: a.text,
      emoji: a.emoji,
      ...(reveal ? { correct: room.correctIndexes.includes(i) } : {})
    })),
    explanation: reveal ? q.explanation : null,
    durationMs: room.questionDurationMs,
    startedAt: room.questionStartedAt,
    endsAt: room.questionEndsAt,
    paused: room.paused
  }
}

export function serializeRoom(room, { role = 'host', playerId = null } = {}) {
  const base = {
    code: room.code,
    status: room.status,
    settings: room.settings,
    paused: room.paused,
    countdownEndsAt: room.countdownEndsAt ?? null,
    serverNow: Date.now(),
    playerCount: room.players.size,
    answeredCount: room.answers.size,
    quiz: {
      id: room.quiz.id,
      title: room.quiz.title,
      description: room.quiz.description,
      emoji: room.quiz.emoji,
      category: room.quiz.category,
      questionCount: room.quiz.questions.length,
      totalSeconds: room.quiz.questions.reduce(
        (sum, q) => sum + (q.time || room.settings.questionTime),
        0
      )
    }
  }

  if (role === 'host') {
    return {
      ...base,
      questionIndex: room.questionIndex,
      question: publicQuestion(room),
      players: [...room.players.values()].map((p) => ({
        id: p.id,
        name: p.name,
        avatar: p.avatar,
        score: p.score,
        streak: p.streak,
        answered: Boolean(room.answers.get(p.id)),
        connected: p.connected
      })),
      leaderboard: leaderboard(room),
      liveDistribution: room.quiz.questions[room.questionIndex]
        ? room.quiz.questions[room.questionIndex].answers.map(
            (_, i) =>
              [...room.answers.values()].filter((answer) => answer.answerIndex === i).length
          )
        : [],
      roundStats: room.roundStats,
      summary: room.summary,
      history: room.history
    }
  }

  const me = playerId ? room.players.get(playerId) : null
  return {
    ...base,
    questionIndex: room.questionIndex,
    question: publicQuestion(room),
    you: me
      ? {
          id: me.id,
          name: me.name,
          avatar: me.avatar,
          score: me.score,
          streak: me.streak,
          bestStreak: me.bestStreak,
          correct: me.correct,
          answered: me.answered
        }
      : null,
    myAnswer: me ? room.answers.get(me.id) ?? null : null,
    award: me && room.roundStats ? room.roundStats.awards[me.id] ?? null : null,
    players: [...room.players.values()].map((p) => ({
      id: p.id,
      name: p.name,
      avatar: p.avatar,
      score: p.score,
      streak: p.streak,
      answered: Boolean(room.answers.get(p.id)),
      connected: p.connected
    })),
    leaderboard: leaderboard(room),
    roundStats: room.roundStats
      ? {
          correctIndexes: room.roundStats.correctIndexes,
          distribution: room.roundStats.distribution,
          answeredCount: room.roundStats.answeredCount
        }
      : null,
    summary: room.summary
  }
}
