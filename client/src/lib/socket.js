import { io } from 'socket.io-client'

// URL do servidor Socket.IO (backend)
// Em produção (Firebase + Zeabur), usa VITE_SOCKET_URL
// Em desenvolvimento, conecta na mesma origem (proxy do Vite)
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || ''

// Instância única: o servidor mantém o estado da sala, então reconectar
// com uma socket nova a cada tela quebraria a sessão do jogador.
export const socket = io(SOCKET_URL, {
  autoConnect: false,
  transports: ['websocket', 'polling'],
  reconnection: true,
  reconnectionDelay: 600,
  reconnectionDelayMax: 4000
})

export const socketEvents = {
  state: 'state',
  chat: 'chat',
  reaction: 'reaction',
  kicked: 'kicked',
  roomClosed: 'room:closed'
}
