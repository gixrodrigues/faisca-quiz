import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { socket, socketEvents } from '../lib/socket.js'
import { getPlayerName } from '../lib/storage.js'

export function useRoom(code, role) {
  const [state, setState] = useState(null)
  const [status, setStatus] = useState('connecting')
  const [error, setError] = useState('')
  const [messages, setMessages] = useState([])
  const [reactions, setReactions] = useState([])
  const offsetRef = useRef(0)

  // Horário do servidor, corrigido pelo clock skew do cliente.
  const now = useCallback(() => Date.now() + offsetRef.current, [])

  useEffect(() => {
    if (!code) return undefined
    const upper = String(code).toUpperCase()

    const handleState = (payload) => {
      offsetRef.current = (payload.serverNow || Date.now()) - Date.now()
      setState(payload)
      setStatus('ready')
      setError('')
    }
    const handleChat = (msg) => setMessages((prev) => [...prev.slice(-80), msg])
    const handleReaction = (reaction) => {
      const id = `${reaction.ts}-${Math.random().toString(36).slice(2, 7)}`
      setReactions((prev) => [
        ...prev.slice(-8),
        {
          ...reaction,
          id,
          left: 12 + Math.random() * 76,
          bottom: 10 + Math.random() * 40
        }
      ])
      window.setTimeout(
        () => setReactions((prev) => prev.filter((item) => item.id !== id)),
        2300
      )
    }
    const handleKicked = (payload) => {
      setError(payload?.reason || 'Você foi removido da sala.')
      setStatus('kicked')
    }
    const handleClosed = (payload) => {
      setError(payload?.reason || 'A sala foi encerrada.')
      setStatus('closed')
    }

    socket.on(socketEvents.state, handleState)
    socket.on(socketEvents.chat, handleChat)
    socket.on(socketEvents.reaction, handleReaction)
    socket.on(socketEvents.kicked, handleKicked)
    socket.on(socketEvents.roomClosed, handleClosed)

    const enter = () => {
      setStatus('connecting')
      if (role === 'host') {
        socket.emit('room:attach', { code: upper }, (res) => {
          if (res?.ok) setStatus('ready')
          else {
            setError(res?.error || 'Não foi possível abrir a sala.')
            setStatus('error')
          }
        })
        return
      }

      const name = getPlayerName()
      if (!name) {
        setError('Falta o seu nome para entrar na sala.')
        setStatus('error')
        return
      }
      socket.emit('room:join', { code: upper, name }, (res) => {
        if (res?.ok) {
          setStatus('ready')
          setError('')
        } else {
          setError(res?.error || 'Não foi possível entrar na sala.')
          setStatus('error')
        }
      })
    }

    const handleConnect = () => enter()
    socket.on('connect', handleConnect)

    if (socket.connected) enter()
    else socket.connect()

    return () => {
      socket.off(socketEvents.state, handleState)
      socket.off(socketEvents.chat, handleChat)
      socket.off(socketEvents.reaction, handleReaction)
      socket.off(socketEvents.kicked, handleKicked)
      socket.off(socketEvents.roomClosed, handleClosed)
      socket.off('connect', handleConnect)
    }
  }, [code, role])

  const emit = useCallback(
    (event, payload) =>
      new Promise((resolve) => {
        socket.emit(event, payload, (res) =>
          resolve(res ?? { ok: false, error: 'O servidor não respondeu.' })
        )
      }),
    []
  )

  const actions = useMemo(() => {
    return {
      start: () => emit('host:start'),
      reveal: () => emit('host:reveal'),
      next: () => emit('host:next'),
      pause: () => emit('host:pause'),
      resume: () => emit('host:resume'),
      kick: (playerId) => emit('host:kick', { playerId }),
      end: () => emit('host:end'),
      setSettings: (settings) => emit('host:settings', settings),
      answer: (answerIndex) => emit('player:answer', { answerIndex }),
      setAvatar: (avatar) => emit('player:avatar', { avatar }),
      leave: () => emit('player:leave'),
      chat: (text) => emit('chat:send', { text }),
      reaction: (emoji) => emit('reaction', { emoji })
    }
  }, [emit])

  return { state, status, error, messages, reactions, now, actions, emit }
}
