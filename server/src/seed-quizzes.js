// Biblioteca inicial, em português do Brasil. Cada pergunta traz explicação
// para transformar a partida em conversa depois do jogo.
export const SEED_QUIZZES = [
  {
    id: 'geo-brasil',
    title: 'Brasil de ponta a ponta',
    description: 'Geografia do Brasil sem pegadinha.',
    emoji: '🗺️',
    category: 'Geografia',
    source: 'seed',
    questions: [
      {
        text: 'Qual é a capital do estado do Acre?',
        emoji: '🏛️',
        answers: ['Porto Velho', 'Rio Branco', 'Boa Vista', 'Macapá'],
        correct: 1,
        explanation:
          'Rio Branco foi fundada em 1888 com o objetivo de fixar a população na região e substituir o antigo povoado.'
      },
      {
        text: 'O Rio Amazonas nasce da confluência de quais rios?',
        emoji: '🌊',
        answers: [
          'Tapajós e Xingu',
          'Negro e Madeira',
          'Purus e Javari',
          'Juruá e Acre'
        ],
        correct: 1,
        explanation:
          'O Amazonas se forma na confluência do Rio Negro (à esquerda) com o Rio Madeira (à direita), em Manaus.'
      },
      {
        text: 'Qual estado brasileiro é conhecido como "Terra da Garoa"?',
        emoji: '⛏️',
        answers: ['São Paulo', 'Paraná', 'Minas Gerais', 'Bahia'],
        correct: 2,
        explanation:
          'A expressão vem das lavouras de ouro no século XVIII — de uma família que trocava ferramentas de ferro por pepitas de ouro.'
      },
      {
        text: 'Qual é a capital do estado mais populoso do Brasil?',
        emoji: '🏙️',
        answers: ['Rio de Janeiro', 'São Paulo', 'Salvador', 'Fortaleza'],
        correct: 1,
        explanation:
          'São Paulo concentra cerca de 44 milhões de habitantes e é a maior cidade da América do Sul.'
      },
      {
        text: 'Qual país da América do Sul faz fronteira com todos os outros países do continente?',
        emoji: '🌎',
        answers: ['Brasil', 'Chile', 'Argentina', 'Uruguai'],
        correct: 2,
        explanation:
          'A Argentina faz fronteira com Bolívia, Brasil, Chile, Paraguai e Uruguai — todos os seus vizinhos.'
      },
      {
        text: 'Qual ilha brasileira é um Parque Nacional com reconhecimento da UNESCO?',
        emoji: '🏝️',
        answers: ['Ilha Grande', 'Fernando de Noronha', 'Ilha do Mel', 'Ilha de Marajó'],
        correct: 1,
        explanation:
          'Fernando de Noronha é uma reserva e um santuário marinho, com golfinhos, tartarugas-marinhas e águas cristalinas.'
      }
    ]
  },
  {
    id: 'ciencia-asap',
    title: 'Ciência ASAP',
    description: 'O que você lembra de escola — sem colar na prova.',
    emoji: '🧪',
    category: 'Ciências',
    source: 'seed',
    questions: [
      {
        text: 'Quantos ossos tem o esqueleto de um adulto saudável?',
        emoji: '🦴',
        answers: ['206', '186', '246', '300'],
        correct: 0,
        explanation: 'São 206 ossos: 80 pares de ossos, mais esterno, ímpar e mandíbula.'
      },
      {
        text: 'Qual é o planeta mais quente do Sistema Solar?',
        emoji: '🪐',
        answers: ['Marte', 'Terra', 'Vênus', 'Mercúrio'],
        correct: 2,
        explanation:
          'Vênus é o mais quente por causa do efeito estufa extremo — Mercúrio é o mais próximo do Sol, mas não perde calor.'
      },
      {
        text: 'Qual gás as plantas absorvem para fazer fotossíntese?',
        emoji: '🌿',
        answers: ['Oxigênio', 'Gás carbônico', 'Nitrogênio', 'Hidrogênio'],
        correct: 1,
        explanation:
          'A planta usa CO₂, água e luz para produzir glicose, liberando oxigênio — o contrário do que a gente respira.'
      },
      {
        text: 'No topo do Himalaia, a água ferve a...',
        emoji: '🏔️',
        answers: [
          '100 °C, como no nível do mar',
          'Abaixo de 100 °C',
          'Acima de 100 °C',
          'Exatamente 0 °C'
        ],
        correct: 1,
        explanation:
          'A pressão atmosférica é menor, então a água ferve antes dos 100 °C — por isso o arroz não cozinha na altitude.'
      },
      {
        text: 'Quantos cromossomos tem uma célula somática humana?',
        emoji: '🧬',
        answers: ['23', '46', '48', '44'],
        correct: 1,
        explanation:
          'São 46 cromossomos: 23 herdados da mãe e 23 do pai. As células sexuais têm 23.'
      },
      {
        text: 'Qual é o pH aproximado do sangue humano?',
        emoji: '🩸',
        answers: ['6,5', '5,0', '7,4', '9,2'],
        correct: 2,
        explanation: 'O sangue é levemente alcalino: pH entre 7,35 e 7,45, sob controle estrito do corpo.'
      }
    ]
  },
  {
    id: 'copa-brasil',
    title: 'Brasil na Copa',
    description: 'Do Maracanazo ao triunfo em 2002.',
    emoji: '⚽',
    category: 'Esportes',
    source: 'seed',
    questions: [
      {
        text: 'Em que ano o Brasil conquistou seu primeiro título de Copa do Mundo?',
        emoji: '🏆',
        answers: ['1938', '1958', '1962', '1970'],
        correct: 1,
        explanation:
          'Suécia de 1958, com um time de meninos — Pelé, Garrincha, Vavá, Zito, Didi — que inaugurou a era Yellow.'
      },
      {
        text: 'O "Maracanazo" aconteceu em qual Copa?',
        emoji: '😱',
        answers: ['1950', '1938', '1966', '1994'],
        correct: 0,
        explanation:
          'Uruguai venceu o Brasil por 2 a 1 no Estádio do Maracanã, no dia 16 de julho de 1950.'
      },
      {
        text: 'Quem foi a camisa 10 da seleção campeã de 1970?',
        emoji: '👑',
        answers: ['Zico', 'Garrincha', 'Pelé', 'Rivellino'],
        correct: 2,
        explanation:
          'O time de 1970 é considerado pela FIFA a melhor seleção de todos os tempos — e Pelé era o maestro.'
      },
      {
        text: 'Quantas Copas do Mundo o Brasil já venceu?',
        emoji: '🌟',
        answers: ['3', '5', '2', '4'],
        correct: 1,
        explanation:
          'São 5 títulos: 1958, 1962, 1970, 1994 e 2002. A Argentina tem 3.'
      },
      {
        text: 'Como foi o placar da final de 2002 contra a Alemanha?',
        emoji: '🥅',
        answers: ['1 a 0', '2 a 0', '0 a 1', '3 a 2'],
        correct: 1,
        explanation:
          'Ronaldo marcou os dois gols da final no Yokohama: 2 a 0, e o pentacampeonato.'
      },
      {
        text: 'Qual país sediou a Copa do Mundo de 2014?',
        emoji: '🏟️',
        answers: ['França', 'Brasil', 'Alemanha', 'Itália'],
        correct: 1,
        explanation: 'Foi a segunda vez que o Brasil sediou a Copa — a primeira em 1950.'
      }
    ]
  },
  {
    id: 'mundo-digital',
    title: 'Mundo Digital',
    description: 'Internet, código e segurança em linguagem simples.',
    emoji: '💾',
    category: 'Tecnologia',
    source: 'seed',
    questions: [
      {
        text: 'O que significa HTML?',
        emoji: '📄',
        answers: [
          'High Transfer Machine Language',
          'Home Tool Markup Language',
          'HyperText Markup Language',
          'Hyperlink Text Mode Language'
        ],
        correct: 2,
        explanation:
          'A linguagem de marcação que descreve a estrutura de uma página: títulos, parágrafos, imagens e links.'
      },
      {
        text: 'Quem é creditado como inventor da World Wide Web?',
        emoji: '🕸️',
        answers: ['Alan Turing', 'Vint Cerf', 'Tim Berners-Lee', 'Steve Jobs'],
        correct: 2,
        explanation:
          'Tim Berners-Lee criou a Web no CERN, em 1989, para facilitar a troca de documentos entre physicists.'
      },
      {
        text: 'Quantos bits formam um byte?',
        emoji: '🔢',
        answers: ['4', '8', '16', '32'],
        correct: 1,
        explanation: 'Um byte tem 8 bits e representa valores de 0 a 255 — a base de quase tudo em computação.'
      },
      {
        text: 'O que é "phishing"?',
        emoji: '🎣',
        answers: [
          'Uma técnica de compressão de arquivos',
          'Um formato de imagem leve',
          'Um golpe que falsifica páginas para roubar dados',
          'Um tipo de firewall corporativo'
        ],
        correct: 2,
        explanation:
          'O nome vem de "fishing" (pescar) — o bandido "pesca" credenciais com e-mails e páginas falsas.'
      },
      {
        text: 'O que a sigla API significa?',
        emoji: '🔌',
        answers: [
          'Interface de Programação de Aplicativos',
          'Aplicativo de Página Inicial',
          'Protocolo de Arquivos Internet',
          'Advanced Process Interface'
        ],
        correct: 0,
        explanation:
          'É o contrato que permite dois programas conversarem — é o que faz o botão "Entrar com Google" funcionar.'
      },
      {
        text: 'Em que ano o primeiro iPhone foi lançado?',
        emoji: '📱',
        answers: ['2005', '2007', '2009', '2011'],
        correct: 1,
        explanation: '29 de junho de 2007 — e mudou o desenho do telefone para sempre.'
      }
    ]
  },
  {
    id: 'som-e-tela',
    title: 'Som & Tela',
    description: 'Cultura pop para fechar a noite.',
    emoji: '🎬',
    category: 'Cultura',
    source: 'seed',
    questions: [
      {
        text: 'Qual banda lançou "Bohemian Rhapsody"?',
        emoji: '🎸',
        answers: ['Queen', 'Led Zeppelin', 'Pink Floyd', 'The Beatles'],
        correct: 0,
        explanation: 'Freddie Mercury e companhia, 1975 — a faixa mais tocada do rádio por décadas.'
      },
      {
        text: 'Quem escreveu a saga de Harry Potter?',
        emoji: '🧙',
        answers: ['Cassandra Clare', 'J. K. Rowling', 'Suzanne Collins', 'C. S. Lewis'],
        correct: 1,
        explanation: 'J. K. Rowling começou a saga no trem de volta a Londres, em 1990.'
      },
      {
        text: 'Em qual série aparece a cidade de Hawkins?',
        emoji: '📺',
        answers: ['The OA', 'Dark', 'Stranger Things', 'Westworld'],
        correct: 2,
        explanation: 'A cidade de Hawkins, Indiana, é o cenário central da série de 2016.'
      },
      {
        text: 'Qual filme venceu o Oscar de melhor filme em 2019?',
        emoji: '🎞️',
        answers: ['1917', 'Parasita', 'Joker', 'Green Book'],
        correct: 1,
        explanation:
          'Bong Joon-ho levou o prêmio — o primeiro filme não em inglês a ganhar a categoria.'
      },
      {
        text: 'Qual é o jogo mais vendido da história?',
        emoji: '🧱',
        answers: ['Tetris', 'Minecraft', 'GTA V', 'Roblox'],
        correct: 1,
        explanation: 'Minecraft passou de 300 milhões de cópias vendidas em todo o mundo.'
      },
      {
        text: 'Quem canta "Evidências"?',
        emoji: '🎤',
        answers: [
          'Chitãozinho e Xororó',
          'Os Paralamas do Sucesso',
          'Mamonas Assassinas',
          'Arlindo Cruz'
        ],
        correct: 0,
        explanation: 'A dupla sertaneja gravou a canção em 1996, dentro do álbum "Vendas E Ofertas".'
      }
    ]
  }
]
