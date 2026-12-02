import { useEffect, useRef, useState } from 'react'

export function useCountdown({ endsAt, durationMs, paused, now = Date.now }) {
  const [remaining, setRemaining] = useState(durationMs || 0)

  useEffect(() => {
    if (!endsAt || paused) return undefined
    const tick = () => setRemaining(Math.max(0, endsAt - now()))
    tick()
    const id = setInterval(tick, 100)
    return () => clearInterval(id)
  }, [endsAt, paused, now])

  const ratio = durationMs ? Math.max(0, Math.min(1, remaining / durationMs)) : 0
  return {
    remaining,
    ratio,
    seconds: Math.ceil(remaining / 1000),
    expired: remaining <= 0
  }
}

// Bipe a cada segundo nos últimos cinco — a tensão que segura a sala.
export function useCountdownBeep({ seconds, enabled = true, beep }) {
  const last = useRef(null)

  useEffect(() => {
    if (!enabled || seconds <= 0 || seconds > 5) {
      last.current = null
      return
    }
    if (last.current === seconds) return
    last.current = seconds
    beep?.(seconds)
  }, [seconds, enabled, beep])
}
