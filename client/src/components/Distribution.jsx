export default function Distribution({ distribution = [], highlight = [] }) {
  const counts = distribution.filter((value) => Number.isFinite(value))
  if (!counts.length) return null

  const max = Math.max(1, ...counts)

  return (
    <div className="distribution">
      {counts.map((count, index) => (
        <div className="distribution__row" key={index}>
          <span className="faint">{index + 1}</span>
          <div className="distribution__bar">
            <div
              className="distribution__fill"
              style={{
                width: `${(count / max) * 100}%`,
                background: `var(--ans-${index + 1})`,
                opacity: highlight.length && !highlight.includes(index) ? 0.4 : 1
              }}
            />
          </div>
          <span className="distribution__count">{count}</span>
        </div>
      ))}
    </div>
  )
}
