import { Link, NavLink } from 'react-router-dom'
import { useState } from 'react'
import PrefsDialog from './PrefsDialog.jsx'

export default function TopBar() {
  const [openPrefs, setOpenPrefs] = useState(false)

  return (
    <>
      <header className="topbar">
        <div className="shell topbar__inner">
          <Link to="/" className="brand">
            <span className="brand__bolt" aria-hidden="true">
              ⚡
            </span>
            Mapara
          </Link>

          <nav className="topbar__nav" aria-label="Navegação principal">
            <NavLink
              to="/biblioteca"
              className={({ isActive }) =>
                `topbar__link ${isActive ? '' : 'topbar__link--optional'}`
              }
            >
              Biblioteca
            </NavLink>
            <NavLink
              to="/criar"
              className={({ isActive }) =>
                `topbar__link ${isActive ? '' : 'topbar__link--optional'}`
              }
            >
              Criar quiz
            </NavLink>
            <button
              type="button"
              className="topbar__link"
              onClick={() => setOpenPrefs(true)}
              aria-label="Ajustes de som e acessibilidade"
            >
              ⚙︎
            </button>
          </nav>
        </div>
      </header>

      {openPrefs && <PrefsDialog onClose={() => setOpenPrefs(false)} />}
    </>
  )
}
