export function formatScore(value) {
  return Number(value ?? 0).toLocaleString('pt-BR')
}

export function formatTime(ms) {
  const total = Math.max(0, Math.round((ms ?? 0) / 1000))
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

export function formatClock(ts) {
  if (!ts) return ''
  return new Date(ts).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
}

export function formatPercent(ratio) {
  return `${Math.round((ratio ?? 0) * 100)}%`
}

export function pluralize(count, singular, plural) {
  return `${count} ${count === 1 ? singular : plural}`
}
