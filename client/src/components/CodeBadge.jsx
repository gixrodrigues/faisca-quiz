export default function CodeBadge({ code, hint = 'Digite este código no celular' }) {
  return (
    <div className="code-badge">
      <span className="code-badge__value">{code}</span>
      <span className="code-badge__hint">{hint}</span>
    </div>
  )
}
