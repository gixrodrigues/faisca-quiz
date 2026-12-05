import { getLocalQuizzes } from './storage.js'

const API_URL = import.meta.env.VITE_API_URL || ''

function api(path) {
  return `${API_URL}${path}`
}

export async function fetchQuizzes() {
  let remote = []
  try {
    const response = await fetch(api('/api/quizzes'))
    if (!response.ok) throw new Error('Servidor indisponível')
    const data = await response.json()
    remote = Array.isArray(data.quizzes) ? data.quizzes : []
  } catch {
    remote = []
  }

  const merged = [...remote]
  for (const local of getLocalQuizzes()) {
    const index = merged.findIndex((quiz) => quiz.id === local.id)
    const shaped = {
      ...local,
      source: 'custom',
      questionCount: local.questions?.length ?? 0
    }
    if (index >= 0) merged[index] = { ...merged[index], ...shaped }
    else merged.push(shaped)
  }
  return merged
}

export async function saveQuizToServer(quiz) {
  const response = await fetch(api('/api/quizzes'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ quiz })
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.error || 'Não foi possível salvar no servidor.')
  return data.quiz
}

export async function deleteQuizFromServer(id) {
  const response = await fetch(api(`/api/quizzes/${encodeURIComponent(id)}`), { method: 'DELETE' })
  if (!response.ok) throw new Error('Não foi possível excluir do servidor.')
  return true
}
