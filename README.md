# Faísca — Quiz ao vivo

Clone melhorado do Kahoot, em português do Brasil, com salas reais, multiplayer em tempo real e um motor de pontuação que recompensa velocidade e sequência de acertos.

## O que tem aqui

- **Salas por código de 5 caracteres** — o apresentador cria a sala, jogadores entram no celular digitando o código
- **Sincronização autoritativa** — o servidor dita o tempo, a ordem das perguntas e o placar; nada fica no cliente
- **Pontuação por velocidade + streak** — acerto rápido = mais pontos; acertos seguidos multiplicam o ganho (até 2,5×)
- **Contagem regressiva 3-2-1** — antes de cada pergunta, todos veem o enunciado sem poder responder
- **Pódio final com estatísticas** — ranking, precisão da sala, tempo médio, maior sequência
- **Biblioteca de quizzes em pt-BR** — 5 temas prontos (Geografia, Ciências, Copa, Tech, Cultura)
- **Editor de quiz embutido** — crie, edite, duplique, exporte/importe JSON; salve local ou no servidor
- **Chat e reações emoji** — conversa da sala + reações flutuantes na tela do jogo
- **Acessibilidade** — modo daltônico (símbolos nas alternativas), respeita `prefers-reduced-motion`, atalhos de teclado
- **Som e confete** — gerados no navegador via Web Audio API, sem assets externos

## Stack

- **Monorepo** com `npm workspaces` (server + client)
- **Backend:** Node 18+, Express + Socket.IO, ESM nativo, sem banco (dados em memória + JSON no disco)
- **Frontend:** React 18 + Vite, React Router, CSS custom properties, sem UI kit

## Estrutura

```
faisca-quiz/
├── package.json              # workspaces + scripts de topo
├── server/
│   ├── package.json
│   ├── src/
│   │   ├── index.js          # Express + Socket.IO + API REST
│   │   ├── rooms.js          # Motor de salas, estados, pontuação
│   │   ├── scoring.js        # Fórmula de pontos
│   │   ├── quizzes.js        # Biblioteca seed + customizados
│   │   ├── seed-quizzes.js   # 5 quizzes em pt-BR
│   │   └── socket.js         # Handlers Socket.IO
│   ├── data/                 # custom-quizzes.json (criado em runtime)
│   └── test/                 # Testes do motor (node:test)
└── client/
    ├── package.json
    ├── vite.config.js        # Proxy /socket.io e /api → :3001
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── lib/              # socket, prefs, sound, confetti, storage, format, roomClient
        ├── hooks/            # useRoom, useCountdown
        ├── components/       # UI reutilizável (AnswerGrid, TimerRing, Leaderboard, etc.)
        ├── screens/          # Home, Join, Library, QuizEditor, Room (host/player), NotFound
        └── styles/           # tokens.css, base.css, components.css
```

## Como rodar

```bash
# na raiz do projeto
npm install              # instala server + client (workspaces)
npm run dev              # sobe API em :3001 e Vite em :5173 (com proxy)
```

Abra `http://localhost:5173` no navegador.

### Produção

```bash
npm run build            # builda o client em client/dist
npm run start            # serve o build estático + API na mesma porta (3001)
```

## Fluxo rápido

1. **Home** → clique em "Criar uma sala" → escolha um quiz da biblioteca
2. A sala abre com um **código** (ex.: `K7X9M`) — compartilhe com os jogadores
3. Jogadores entram em **/entrar** digitando o código e o nome
4. Apresentador aperta **Começar a partida**
5. Cada pergunta: contagem 3-2-1 → tela de alternativas → timer circular → revela gabarito + explicação → ranking parcial
6. No fim: **pódio animado**, estatísticas da sala, botão "Jogar de novo"

## Diferenças para o Kahoot original

| Kahoot | Faísca |
|--------|--------|
| Host vê ranking, jogador não | **Ranking ao vivo para todos** |
| Sem editor no app | **Editor completo** (criar/editar/importar/exportar) |
| Biblioteca só em inglês | **5 quizzes seed em pt-BR** + suporte a quizzes próprios |
| Pontuação só por velocidade | **Velocidade + sequência (streak)** |
| Sem chat | **Chat + reações emoji** na sala |
| Sem modo daltônico | **Símbolos (▲ ● ■ ◆ ★ ⬢) nas alternativas** |
| Assets de som/imagem | **Tudo sintético** (Web Audio + Canvas), zero download |

## Testes

```bash
npm test                 # roda a suíte do motor (16 testes)
# ou
cd server && npm test
```

## Acessibilidade

- `prefers-reduced-motion` → animações desligadas
- Modo daltônico (⚙️ no topo) → símbolos nas 6 cores de resposta
- Contraste WCAG AA no modo palco
- Navegação por teclado em todas as telas
- `aria-live` no chat e nas reações

## Scripts úteis

| Comando | O que faz |
|---------|-----------|
| `npm run dev` | Dev com hot reload (API + Vite) |
| `npm run build` | Build de produção do client |
| `npm run start` | Build + serve tudo na porta 3001 |
| `npm test` | Testes do motor de salas |
| `npm run dev:api` | Só a API (porta 3001) |
| `npm run dev:web` | Só o Vite (porta 5173) |

## Variáveis de ambiente

```bash
PORT=3001 npm run start   # muda a porta do servidor (padrão 3001)
```

## Licença

MIT — use, estude, modifique, compartilhe.

---

Feito com ⚡ para salas de aula, equipes e noites de quiz.