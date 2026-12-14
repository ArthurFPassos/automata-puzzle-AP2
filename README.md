# Automata Puzzle v2

Jogo educacional para aprender **autômatos finitos** de forma visual: 3 mundos, 30 fases,
8 tipos de atividade, 30 flashcards e um modo de treino. Feito com React 19, Vite 8,
TypeScript 6 e Tailwind CSS 4.

## Como rodar

Requisito: **Node.js 22.12 ou mais recente**.

```bash
npm install
npm run dev        # abre em http://localhost:5173
```

| Script | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Verifica tipos (`tsc -b`) e gera a versão de produção em `dist/` |
| `npm run preview` | Serve a pasta `dist/` localmente |
| `npm run lint` | ESLint (TypeScript + regras do React) |
| `npm test` | Testes automatizados (Vitest): motor de autômatos, dados das 30 fases e armazenamento |
| `npm run typecheck` | Só a verificação de tipos |

A pasta `dist/` **não é versionada**: gere-a com `npm run build` antes de publicar.
As fontes (Space Mono e Outfit) vêm empacotadas pelo npm, então o jogo funciona offline
e não faz requisições a terceiros.

## Estrutura

```
src/
  data/        fases (levels.ts), mundos, flashcards e conquistas
  lib/         motor de autômatos (simulação, equivalência), sorteio e fila do treino
  components/  diagrama (AutomatonViz), tabela de transição e as 8 atividades
  screens/     menu, mundos, fases, jogo, conquistas, flashcards e treino
  utils/       armazenamento do progresso e regras de desbloqueio
  hooks/       useProgress
```

## Como editar ou criar fases

As fases ficam em `src/data/levels.ts`. Cada fase tem:

- `story` (contexto), `concept`, `hint` (dica, custa 20 pontos);
- `summary`: texto **para o aluno**, mostrado em "O que você aprendeu";
- `pedagogy`: nota **para o professor** (não aparece no jogo);
- `states` e `transitions`: o diagrama (vazio nas fases de construção);
- `activity`: a atividade (quiz, associação, ordenar, identificar, caminho, completar rótulos,
  completar diagrama ou construção).

Regras importantes:

- **Convenção de AFD:** cada estado tem no máximo uma seta por símbolo. Se faltar uma seta,
  a leitura cai num estado de erro implícito e a string é rejeitada.
- **Construções:** a resposta do aluno é comparada com `activity.solution` por
  **equivalência de linguagem**. Qualquer autômato que reconheça a mesma linguagem é aceito,
  e um autômato errado nunca passa só por acertar os exemplos. Quando erra, o aluno vê a menor
  string em que o autômato dele falha.
- **Completar diagrama:** também é conferido por equivalência (marcações equivalentes valem).
- **Caminho (select-elements):** `path` é a sequência de estados, em ordem, e pode repetir estados.
- **Completar rótulos:** cada lacuna precisa existir em `transitions` e não dividir o par
  origem→destino com outra transição.

Depois de editar, rode `npm test`: os testes conferem, entre outras coisas, se a resposta de
cada quiz existe, se os caminhos batem com a simulação, se as soluções concordam com os
exemplos e se a linguagem descrita no texto de cada fase é a que o autômato reconhece.

## Progresso salvo

O progresso fica no `localStorage` do navegador, em `automata-puzzle:v3:levels` (fases) e
`automata-puzzle:v3:flashcards` (flashcards). Dados das versões antigas são migrados
automaticamente. No menu, **"Zerar progresso (novo jogador)"** apaga as fases e estrelas;
no Modo Treino há um botão separado para os flashcards. Útil em computadores compartilhados.

## Alinhamento com a BNCC (EF09CO03)

A habilidade EF09CO03 pede *usar autômatos para descrever comportamentos de forma abstrata,
automatizando-os por meio de uma linguagem de programação baseada em eventos*.

- **O jogo cobre a primeira parte:** descrever comportamentos com autômatos (lâmpada, catraca,
  cofre, números binários) e ler, rastrear e construir autômatos finitos.
- **A segunda parte fica para a sala de aula:** o jogo não tem programação por eventos.
  Sugestão: depois do Mundo 2, implementar a catraca da fase 11 no Scratch ou no MakeCode,
  com um bloco "quando receber moeda / quando empurrar" por transição.
- **Nível:** a notação formal (δ, δ*, M = (Q, Σ, δ, q0, F)) aparece nas fases 4, 11, 13 e 16.
  Os flashcards de aprofundamento (fecho de Kleene, expressões regulares, equivalência
  AFD ↔ AFND, minimização e complemento) estão marcados como opcionais e ficam fora do treino
  por padrão.

Veja o histórico de correções em [CHANGELOG.md](CHANGELOG.md).
