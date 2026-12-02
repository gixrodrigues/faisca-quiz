import { io } from 'socket.io-client'

// Instância única: o servidor mantém o estado da sala, então reconectar
// com uma socket nova a cada tela quebraria a sessão do jogador.
export const socket = io({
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
