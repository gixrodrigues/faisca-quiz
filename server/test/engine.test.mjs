import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { computeScore } from '../src/scoring.js'
import {
  createRoom,
  addPlayer,
  submitAnswer,
  endQuestion,
  startGame,
  advance,
  skipCountdown,
  finishGame,
  leaderboard,
  normalizeQuiz,
  serializeRoom,
  deleteRoom,
  getRoom
} from '../src/rooms.js'
import { listQuizzes, getQuiz, saveCustomQuiz, deleteCustomQuiz } from '../src/quizzes.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const CUSTOM_FILE = path.resolve(__dirname, '../data/custom-quizzes.json')

const QUIZ = {
  id: 'teste',
  title: 'Quiz de teste',
  description: '',
  emoji: '🧪',
  category: 'Teste',
  questions: [
    {
      id: 'q1',
      text: 'Quanto é 2 + 2?',
      emoji: '➕',
      answers: [{ text: '3' }, { text: '4' }, { text: '5' }, { text: '6' }],
      correct: 1,
      explanation: 'Quatro.',
      time: 10
    },
    {
      id: 'q2',
      text: 'Qual é a capital do Brasil?',
      emoji: '🏙️',
      answers: [{ text: 'Brasília' }, { text: 'Rio de Janeiro' }, { text: 'São Paulo' }],
      correct: 0
    }
  ]
}

function makeRoom(overrides = {}) {
  return createRoom({
    quiz: QUIZ,
    settings: { countdown: false, questionTime: 10, revealTime: 5, autoAdvance: false },
    hostSocketId: 'host-1',
    ...overrides
  })
}

/* ------------------------------------------------------------ pontuação */

test('acerto imediato vale mais que acerto tardio', () => {
  const rapido = computeScore({
    isCorrect: true,
    elapsedMs: 0,
    durationMs: 20000,
    streakBefore: 0
  })
  const tarde = computeScore({
    isCorrect: true,
    elapsedMs: 20000, // no limite: nada de tempo restante
    durationMs: 20000,
    streakBefore: 0
  })

  assert.ok(rapido.points > tarde.points)
  assert.equal(rapido.points, 1000)
  assert.equal(tarde.points, 300)
  assert.equal(rapido.label, 'Relâmpago')
})

test('erro não pontua', () => {
  const resultado = computeScore({ isCorrect: false, elapsedMs: 100, durationMs: 20000 })
  assert.equal(resultado.points, 0)
})

test('sequência aumenta o ganho e tem teto', () => {
  const primeiro = computeScore({ isCorrect: true, elapsedMs: 0, durationMs: 20000, streakBefore: 0 })
  const quinto = computeScore({ isCorrect: true, elapsedMs: 0, durationMs: 20000, streakBefore: 4 })
  const decimo = computeScore({ isCorrect: true, elapsedMs: 0, durationMs: 20000, streakBefore: 20 })

  assert.ok(quinto.points > primeiro.points)
  assert.equal(decimo.streakMultiplier, 2.5)
})

/* ----------------------------------------------------------------- salas */

test('sala nasce no lobby com código único', () => {
  const sala = makeRoom()
  assert.equal(sala.status, 'lobby')
  assert.equal(sala.code.length, 5)
  assert.equal(getRoom(sala.code), sala)

  const outra = makeRoom()
  assert.notEqual(outra.code, sala.code)

  deleteRoom(sala.code)
  deleteRoom(outra.code)
  assert.equal(getRoom(sala.code), null)
})

test('jogadores entram e aparecem no placar zerado', () => {
  const sala = makeRoom()
  const ana = addPlayer(sala, { name: 'Ana', socketId: 's1' })
  const bruno = addPlayer(sala, { name: 'Bruno', socketId: 's2' })

  assert.equal(sala.players.size, 2)
  assert.equal(ana.score, 0)
  assert.ok(ana.avatar && bruno.avatar)
  assert.notEqual(ana.avatar, bruno.avatar)

  deleteRoom(sala.code)
})

test('partida abre com contagem regressiva antes da pergunta', () => {
  const sala = makeRoom({ settings: { countdown: true, questionTime: 10 } })
  addPlayer(sala, { name: 'Ana', socketId: 's1' })

  startGame(sala)
  assert.equal(sala.status, 'countdown')
  assert.ok(sala.countdownEndsAt > Date.now())

  skipCountdown(sala)
  assert.equal(sala.status, 'question')
  assert.ok(sala.questionEndsAt > Date.now())

  deleteRoom(sala.code)
})

test('respostas valem pontos e o placar se ordena', () => {
  const sala = makeRoom()
  const ana = addPlayer(sala, { name: 'Ana', socketId: 's1' })
  const bruno = addPlayer(sala, { name: 'Bruno', socketId: 's2' })

  startGame(sala)

  assert.equal(submitAnswer(sala, ana.id, 1), true)
  assert.equal(submitAnswer(sala, ana.id, 0), false, 'não aceita segunda resposta')
  assert.equal(submitAnswer(sala, bruno.id, 0), true)
  assert.equal(submitAnswer(sala, 'inexistente', 1), false)

  endQuestion(sala, 'host')

  assert.equal(sala.status, 'reveal')
  assert.ok(ana.score > 0, 'quem acertou pontua')
  assert.equal(bruno.score, 0, 'quem errou não pontua')
  assert.equal(ana.streak, 1)
  assert.equal(bruno.streak, 0, 'erro zera a sequência')

  const ranking = leaderboard(sala)
  assert.equal(ranking[0].name, 'Ana')
  assert.equal(ranking[0].rank, 1)

  deleteRoom(sala.code)
})

test('distribuição de respostas e gabarito chegam no estado público', () => {
  const sala = makeRoom()
  const ana = addPlayer(sala, { name: 'Ana', socketId: 's1' })
  const bruno = addPlayer(sala, { name: 'Bruno', socketId: 's2' })

  startGame(sala)
  submitAnswer(sala, ana.id, 1)
  submitAnswer(sala, bruno.id, 1)

  const antes = serializeRoom(sala, { role: 'player', playerId: ana.id })
  assert.equal(
    antes.question.answers.find((a) => a.correct !== undefined),
    undefined,
    'não vaza o gabarito antes da revelação'
  )

  endQuestion(sala, 'timeout')

  const depois = serializeRoom(sala, { role: 'player', playerId: ana.id })
  assert.equal(depois.question.answers[1].correct, true)
  assert.equal(depois.question.answers[0].correct, false)
  assert.equal(depois.roundStats.distribution[1], 2)
  assert.equal(depois.award.isCorrect, true)
  assert.ok(depois.award.points > 0)

  deleteRoom(sala.code)
})

test('jogador que não responde não pontua e vê o tempo esgotado', () => {
  const sala = makeRoom()
  const ana = addPlayer(sala, { name: 'Ana', socketId: 's1' })
  const bruno = addPlayer(sala, { name: 'Bruno', socketId: 's2' })

  startGame(sala)
  submitAnswer(sala, ana.id, 1)
  endQuestion(sala, 'timeout')

  const brunoState = serializeRoom(sala, { role: 'player', playerId: bruno.id })
  assert.equal(brunoState.award, null)
  assert.equal(bruno.score, 0)

  deleteRoom(sala.code)
})

test('a partida avança e termina com resumo', () => {
  const sala = makeRoom()
  const ana = addPlayer(sala, { name: 'Ana', socketId: 's1' })

  startGame(sala)
  submitAnswer(sala, ana.id, 1)
  endQuestion(sala, 'host')
  assert.equal(sala.status, 'reveal')

  advance(sala)
  assert.equal(sala.status, 'question')
  assert.equal(sala.questionIndex, 1)

  submitAnswer(sala, ana.id, 0)
  endQuestion(sala, 'host')
  advance(sala)

  assert.equal(sala.status, 'final')
  assert.equal(sala.summary.totalQuestions, 2)
  assert.equal(sala.summary.totalAnswers, 2)
  assert.equal(sala.summary.totalCorrect, 2)
  assert.equal(sala.summary.accuracy, 1)
  assert.equal(sala.summary.bestStreak, 2, 'dois acertos seguidos formam sequência de 2')

  deleteRoom(sala.code)
})

test('encerrar antes da hora mantém o placar parcial', () => {
  const sala = makeRoom()
  const ana = addPlayer(sala, { name: 'Ana', socketId: 's1' })
  startGame(sala)
  submitAnswer(sala, ana.id, 1)
  endQuestion(sala, 'host')
  finishGame(sala)

  assert.equal(sala.status, 'final')
  assert.ok(ana.score > 0)
  deleteRoom(sala.code)
})

/* -------------------------------------------------------- normalização */

test('quiz sem pergunta válida é filtrado', () => {
  const normalizado = normalizeQuiz({
    title: 'Só um',
    questions: [
      { text: '', answers: [{ text: 'a' }, { text: 'b' }], correct: 0 },
      { text: 'Sem gabarito', answers: [{ text: 'a' }, { text: 'b' }], correct: 9 },
      { text: 'Boa', answers: [{ text: 'a' }, { text: 'b' }], correct: 1 }
    ]
  })

  assert.equal(normalizado.questions.length, 1)
  assert.equal(normalizado.questions[0].text, 'Boa')
  assert.deepEqual(normalizado.questions[0].correct, [1])
})

test('respostas vazias não viram alternativas', () => {
  const normalizado = normalizeQuiz({
    title: 'Filtro',
    questions: [{ text: 'Pergunta', answers: [{ text: 'a' }, { text: '  ' }, { text: 'b' }], correct: 0 }]
  })
  assert.equal(normalizado.questions[0].answers.length, 2)
})

/* ------------------------------------------------------------ biblioteca */

test('a biblioteca começa com os quizzes seed', () => {
  const quizzes = listQuizzes()
  assert.ok(quizzes.length >= 5)
  assert.ok(quizzes.every((quiz) => quiz.questionCount > 0))
  assert.ok(
    quizzes.every((quiz) =>
      quiz.questions.every(
        (q) => Array.isArray(q.correct) && q.correct.length > 0 && q.correct.every((i) => i < q.answers.length)
      )
    ),
    'todo seed precisa de gabarito válido dentro das alternativas'
  )
})

test('quiz customizado é salvo, lido e excluído', () => {
  const salvo = saveCustomQuiz({
    title: 'Meu quiz',
    emoji: '🧩',
    questions: [{ text: 'Funciona?', answers: [{ text: 'sim' }, { text: 'não' }], correct: 0 }]
  })

  assert.ok(getQuiz(salvo.id))
  assert.ok(listQuizzes().some((quiz) => quiz.id === salvo.id))

  assert.equal(deleteCustomQuiz(salvo.id), true)
  assert.equal(getQuiz(salvo.id), null)
  assert.equal(deleteCustomQuiz(salvo.id), false)
})

test('excluir todos os customizados deixa o arquivo como lista vazia', () => {
  const antes = listQuizzes().filter((quiz) => quiz.source === 'custom')
  for (const quiz of antes) deleteCustomQuiz(quiz.id)

  if (fs.existsSync(CUSTOM_FILE)) {
    const conteudo = JSON.parse(fs.readFileSync(CUSTOM_FILE, 'utf8'))
    assert.deepEqual(conteudo, [])
  }
  assert.ok(listQuizzes().every((quiz) => quiz.source === 'seed'))
})
