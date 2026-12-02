import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <main className="center-screen">
      <div>
        <div className="empty-state__emoji">🧭</div>
        <h1>Essa página não existe</h1>
        <p className="muted">O endereço pode ter mudado de nome — como quizzes de boa sorte.</p>
        <Link to="/" className="btn btn--primary">
          Voltar ao início
        </Link>
      </div>
    </main>
  )
}
