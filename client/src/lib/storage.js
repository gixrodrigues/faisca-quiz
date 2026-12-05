const KEYS = {
  playerName: 'mapara:nome',
  hostCodes: 'mapara:salas',
  customQuizzes: 'mapara:quizzes',
  prefs: 'mapara:prefs'
}

function safeParse(raw, fallback) {
  try {
    const parsed = JSON.parse(raw)
    return parsed ?? fallback
  } catch {
    return fallback
  }
}

export function getPlayerName() {
  return localStorage.getItem(KEYS.playerName) || ''
}

export function setPlayerName(name) {
  localStorage.setItem(KEYS.playerName, name)
}

export function rememberHostRoom(code, quizId) {
  const rooms = safeParse(localStorage.getItem(KEYS.hostCodes), {})
  rooms[code] = { quizId, at: Date.now() }
  localStorage.setItem(KEYS.hostCodes, JSON.stringify(rooms))
}

export function forgetHostRoom(code) {
  const rooms = safeParse(localStorage.getItem(KEYS.hostCodes), {})
  delete rooms[code]
  localStorage.setItem(KEYS.hostCodes, JSON.stringify(rooms))
}

export function getLocalQuizzes() {
  return safeParse(localStorage.getItem(KEYS.customQuizzes), [])
}

export function saveLocalQuiz(quiz) {
  const list = getLocalQuizzes()
  const index = list.findIndex((q) => q.id === quiz.id)
  if (index >= 0) list[index] = quiz
  else list.push(quiz)
  localStorage.setItem(KEYS.customQuizzes, JSON.stringify(list))
  return quiz
}

export function deleteLocalQuiz(id) {
  const list = getLocalQuizzes().filter((q) => q.id !== id)
  localStorage.setItem(KEYS.customQuizzes, JSON.stringify(list))
}

export function readPrefs(defaults) {
  const stored = safeParse(localStorage.getItem(KEYS.prefs), {})
  return { ...defaults, ...stored }
}

export function writePrefs(prefs) {
  localStorage.setItem(KEYS.prefs, JSON.stringify(prefs))
}
