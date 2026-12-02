import { usePrefs } from '../lib/prefs.jsx'

export default function PrefsDialog({ onClose }) {
  const prefs = usePrefs()

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Ajustes"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="modal">
        <h2 className="panel__title" style={{ marginBottom: 18 }}>
          Ajustes
        </h2>

        <div className="stack">
          <label className="check">
            <input
              type="checkbox"
              checked={prefs.sound}
              onChange={(event) => prefs.setPref('sound', event.target.checked)}
            />
            Efeitos sonoros
          </label>

          <label className="check">
            <input
              type="checkbox"
              checked={prefs.colorblind}
              onChange={(event) => prefs.setPref('colorblind', event.target.checked)}
            />
            Modo daltônico (símbolos nas alternativas)
          </label>

          <label className="check">
            <input
              type="checkbox"
              checked={prefs.reduceMotion}
              onChange={(event) => prefs.setPref('reduceMotion', event.target.checked)}
            />
            Reduzir animações
          </label>

          <div className="note">
            As alternativas sempre têm forma própria (▲ ● ■ ◆) e o contraste segue as regras
            de leitura de tela. A preferência fica salva neste navegador.
          </div>

          <button type="button" className="btn btn--primary btn--block" onClick={onClose}>
            Fechar
          </button>
        </div>
      </div>
    </div>
  )
}
