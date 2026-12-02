import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { readPrefs, writePrefs } from './storage.js'

const DEFAULTS = {
  sound: true,
  colorblind: false,
  reduceMotion: false,
  showChat: true
}

const PrefsContext = createContext(null)

function systemPrefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function PrefsProvider({ children }) {
  const [prefs, setPrefs] = useState(() => readPrefs(DEFAULTS))

  useEffect(() => {
    writePrefs(prefs)
  }, [prefs])

  const value = useMemo(() => {
    const reduced = prefs.reduceMotion || systemPrefersReducedMotion()
    return {
      ...prefs,
      reducedMotion: reduced,
      setPref: (key, next) => setPrefs((prev) => ({ ...prev, [key]: next })),
      toggle: (key) => setPrefs((prev) => ({ ...prev, [key]: !prev[key] }))
    }
  }, [prefs])

  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>
}

export function usePrefs() {
  const ctx = useContext(PrefsContext)
  if (!ctx) throw new Error('usePrefs precisa estar dentro de PrefsProvider')
  return ctx
}
