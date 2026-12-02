// Pontuação: base por velocidade + multiplicador de sequência (streak).
export const SCORE = {
  min: 300,
  max: 1000,
  streakStep: 0.15,
  streakCap: 2.5
}

export function computeScore({ isCorrect, elapsedMs, durationMs, streakBefore = 0 }) {
  if (!isCorrect) {
    return {
      points: 0,
      base: 0,
      streakMultiplier: 1,
      speedRatio: 0,
      label: 'errou'
    }
  }

  const duration = Math.max(1, durationMs)
  const remaining = Math.max(0, duration - Math.min(elapsedMs, duration))
  const speedRatio = Math.min(1, remaining / duration)
  const base = Math.round(SCORE.min + (SCORE.max - SCORE.min) * speedRatio)
  const streakMultiplier = Math.min(1 + SCORE.streakStep * streakBefore, SCORE.streakCap)
  const points = Math.round(base * streakMultiplier)

  let label = 'Na última hora'
  if (speedRatio >= 0.75) label = 'Relâmpago'
  else if (speedRatio >= 0.45) label = 'No tempo'

  return {
    points,
    base,
    streakMultiplier: Number(streakMultiplier.toFixed(2)),
    speedRatio: Number(speedRatio.toFixed(3)),
    label
  }
}
