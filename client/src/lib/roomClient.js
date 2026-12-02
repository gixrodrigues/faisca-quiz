import { socket } from './socket.js'

function withTimeout(promise, ms, message) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error(message)), ms))
  ])
}

export function createRoom({ quizId, quiz, settings } = {}) {
  const request = new Promise((resolve, reject) => {
    const start = () => {
      socket.emit('room:create', { quizId, quiz, settings }, (res) => {
        if (res?.ok) resolve(res)
        else reject(new Error(res?.error || 'Não foi possível criar a sala.'))
      })
    }
    if (socket.connected) start()
    else {
      socket.once('connect', start)
      socket.connect()
    }
  })

  return withTimeout(request, 8000, 'O servidor não respondeu. Ele está rodando?')
}

export function joinRoom(code, name) {
  const request = new Promise((resolve, reject) => {
    const start = () => {
      socket.emit('room:join', { code, name }, (res) => {
        if (res?.ok) resolve(res)
        else reject(new Error(res?.error || 'Não foi possível entrar na sala.'))
      })
    }
    if (socket.connected) start()
    else {
      socket.once('connect', start)
      socket.connect()
    }
  })

  return withTimeout(request, 8000, 'O servidor não respondeu. Ele está rodando?')
}
