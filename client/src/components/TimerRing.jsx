const RADIUS = 40
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export default function TimerRing({ ratio = 0, seconds = 0, paused = false }) {
  const urgent = !paused && seconds <= 5
  const offset = CIRCUMFERENCE * (1 - Math.max(0, Math.min(1, ratio)))

  return (
    <div
      className={`timer-ring ${urgent ? 'timer-ring--urgent' : ''} ${paused ? 'timer-ring--paused' : ''}`}
      role="timer"
      aria-label={paused ? 'Pausado' : `${seconds} segundos restantes`}
    >
      <svg width="92" height="92" viewBox="0 0 92 92" aria-hidden="true">
        <circle className="timer-ring__track" cx="46" cy="46" r={RADIUS} />
        <circle
          className="timer-ring__value"
          cx="46"
          cy="46"
          r={RADIUS}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="timer-ring__label">{paused ? '❚❚' : seconds}</div>
    </div>
  )
}
