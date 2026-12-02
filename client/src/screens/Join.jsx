import { useState } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import TopBar from '../components/TopBar.jsx'
import { joinRoom } from '../lib/roomClient.js'
import { getPlayerName, setPlayerName } from '../lib/storage.js'
import { sfx } from '../lib/sound.js'

export default function Join() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [code, setCode] = useState((params.get('code') || '').toUpperCase())
  const [name, setName] = useState(getPlayerName())
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    const cleanCode = code.trim().toUpperCase()
    const cleanName = name.trim()

    if (cleanCode.length < 4) {
      setError('O código da sala tem cinco caracteres.')
      return
    }
    if (cleanName.length < 2) {
      setError('Escreva um nome com pelo menos duas letras.')
      return
    }

    setBusy(true)
    setError('')
    try {
      await joinRoom(cleanCode, cleanName)
      setPlayerName(cleanName)
      sfx.join()
      navigate(`/jogo/${cleanCode}`)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <>
      <TopBar />

      <main className="shell" style={{ maxWidth: 560, paddingBottom: 80 }}>
        <div style={{ paddingTop: 'clamp(30px, 6vw, 60px)' }}>
          <span className="hero__kicker">Entrar na partida</span>
          <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3rem)' }}>Qual é o código da sala?</h1>
          <p className="muted">
            Peça o código para quem está apresentando. Ele aparece na tela do apresentador,
            em letras grandes.
          </p>

          <form className="stack" onSubmit={submit} style={{ marginTop: 26 }}>
            <div className="field">
              <label className="field__label" htmlFor="codigo">
                Código da sala
              </label>
              <input
                id="codigo"
                className="input input--code"
                value={code}
                onChange={(event) => setCode(event.target.value.toUpperCase().slice(0, 5))}
                placeholder="ABCDE"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                required
              />
            </div>

            <div className="field">
              <label className="field__label" htmlFor="nome">
                Seu nome
              </label>
              <input
                id="nome"
                className="input"
                value={name}
                onChange={(event) => setName(event.target.value.slice(0, 20))}
                placeholder="Como você quer aparecer no placar?"
                autoComplete="nickname"
                required
              />
            </div>

            {error && <p className="note note--danger">{error}</p>}

            <button type="submit" className="btn btn--primary btn--lg btn--block" disabled={busy}>
              {busy ? 'Entrando…' : 'Entrar na sala'}
            </button>
          </form>

          <p className="faint" style={{ marginTop: 26, fontSize: '0.92rem' }}>
            Está criando o quiz?{' '}
            <Link to="/">Volte para o início</Link> e abra uma sala.
          </p>
        </div>
      </main>
    </>
  )
}
