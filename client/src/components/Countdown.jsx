import { useEffect, useState } from 'react'

export default function Countdown({ endsAt, now }) {
  const [value, setValue] = useState(3)

  useEffect(() => {
    if (!endsAt) return undefined
    const tick = () => setValue(Math.max(0, Math.ceil((endsAt - now()) / 1000)))
    tick()
    const id = setInterval(tick, 100)
    return () => clearInterval(id)
  }, [endsAt, now])

  return (
    <div className="countdown-overlay" role="status" aria-live="assertive">
      <div className="countdown-overlay__num" key={value}>
        {value > 0 ? value : 'Já!'}
      </div>
      <p className="countdown-overlay__hint">Preparem as respostas</p>
    </div>
  )
}
