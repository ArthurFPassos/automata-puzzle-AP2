# 🤖 Automata Puzzle

Jogo educacional para ensino de **Autômatos Finitos** alinhado à **BNCC EF09CO03**.

## 🚀 Como rodar

```bash
# 1. Instale as dependências
npm install

# 2. Inicie o servidor de desenvolvimento
npm run dev

# 3. Acesse no navegador
# http://localhost:5173
```

## 🏗️ Build para produção

```bash
npm run build
npm run preview
```

## 📁 Estrutura do Projeto

```
src/
├── types/          # Interfaces TypeScript globais
├── data/           # Dados dos mundos, fases e conquistas
│   ├── worlds.ts
│   ├── levels.ts           # Índice dos 30 níveis
│   ├── levels-w1-w2.ts    # Mundos 1 e 2 (10 fases)
│   ├── levels-w3-w4.ts    # Mundos 3 e 4 (10 fases)
│   ├── levels-w5-w6.ts    # Mundos 5 e 6 (10 fases)
│   └── achievements.ts
├── hooks/          # React hooks
│   └── useProgress.ts     # Gerenciamento de progresso
├── utils/          # Funções utilitárias
│   └── progress.ts        # Persistência e cálculos
├── styles/         # Design system
│   └── tokens.ts          # Cores, fontes, constantes SVG
├── components/     # Componentes reutilizáveis
│   ├── AutomatonViz.tsx   # Visualizador SVG de autômatos
│   ├── Particles.tsx      # Fundo animado
│   ├── Stars.tsx          # Display de estrelas
│   ├── ProgressBar.tsx    # Barra de progresso
│   ├── Toast.tsx          # Notificações
│   ├── AchievementPopup   # Popup de conquista
│   └── SequenceDisplay    # Display de sequência de eventos
└── screens/        # Telas completas
    ├── SplashScreen.tsx   # Tela inicial
    ├── WorldScreen.tsx    # Seleção de mundos
    ├── LevelScreen.tsx    # Seleção de fases
    ├── GameScreen.tsx     # Gameplay principal
    ├── AchievementsScreen # Conquistas
    └── GDDScreen.tsx      # Game Design Document
```

## 🎮 Conteúdo do Jogo

| Mundo | Tema           | Conceitos                              | Fases  |
|-------|----------------|----------------------------------------|--------|
| 🔵 1  | Estados        | Estado inicial, aceitação, erro, ciclo | 1–5    |
| ⚡ 2  | Transições     | δ, determinismo, loops, caminhos       | 6–10   |
| 🎯 3  | Eventos        | Alfabeto Σ, gatilhos, sequências       | 11–15  |
| 🔗 4  | Reconhecimento | L(M), padrões, validação, busca        | 16–20  |
| 📖 5  | Linguagens     | Linguagem formal, ∅, ER, equivalência  | 21–25  |
| 🏆 6  | Desafios Finais| AFD vs AFND, minimização, síntese      | 26–30  |

## 🛠️ Stack

- **React 19** + **TypeScript**
- **Vite** — bundler e dev server
- **Tailwind CSS v4** — estilização
- **SVG puro** — visualizador de autômatos
- **localStorage** — persistência de progresso

## 📚 Alinhamento BNCC

**EF09CO03** — *Usar autômatos para descrever comportamentos de forma abstrata,
automatizando-os através de uma linguagem de programação baseada em eventos.*
